/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";

import { appError } from "../../errors/appError";
import { deleteCloudinaryImages } from "../../utils/cloudinary.helpers";
import { SEOPages } from "./seopages.model";
import { SEOPagesSchema } from "./seoPages.validation";
import { ALL_FIELDS, IMAGE_UPLOADS, Lang, LANGS } from "./seoPages.constants";

const getUploads = (req: Request) => {
  const files = (req.files ?? {}) as Record<string, Express.Multer.File[]>;
  return IMAGE_UPLOADS.flatMap(({ name, path }) => {
    const url = files[name]?.[0]?.path;
    return url ? [{ path, url }] : [];
  });
};

const getImages = (doc: any): string[] =>
  IMAGE_UPLOADS.map(({ path }) => doc.get(path)).filter(Boolean);

// ?lang=en|ar -> plain strings instead of { en, ar }
const localize = (doc: any, lang?: string) => {
  const obj = doc.toJSON();
  if (!LANGS.includes(lang as Lang)) return obj;

  for (const field of ALL_FIELDS) {
    obj[field] = obj[field]?.[lang as Lang] || obj[field]?.en || "";
  }
  return obj;
};

const findActive = async (id: string) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new appError("Invalid SeoPages id", 400);
  }
  const doc = await SEOPages.findById(id);
  if (!doc) throw new appError("SeoPages not found", 404);
  return doc;
};

export const createSeoPages = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const uploads = getUploads(req);
  let saved = false;

  try {
    const validated = SEOPagesSchema.parse(req.body ?? {});

    // only one SEO document is allowed
    if (await SEOPages.exists({ isDeleted: { $ne: true } })) {
      throw new appError("SeoPages already exists, update it instead", 400);
    }

    const doc = new SEOPages(validated);
    uploads.forEach(({ path, url }) => doc.set(path, url));
    await doc.save();
    saved = true;

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "SeoPages created successfully",
      data: doc,
    });
  } catch (error) {
    if (!saved) await deleteCloudinaryImages(uploads.map((u) => u.url));
    next(error);
  }
};

export const getAllSeoPages = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await SEOPages.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "SeoPages retrieved successfully",
      data: data.map((d) => localize(d, req.query.lang as string | undefined)),
    });
  } catch (error) {
    next(error);
  }
};

export const getByIdSeoPages = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await findActive(req.params.id as string);
    if (doc.isDeleted) throw new appError("SeoPages not found", 404);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "SeoPages retrieved successfully",
      data: localize(doc, req.query.lang as string | undefined),
    });
  } catch (error) {
    next(error);
  }
};

export const updateSeoPages = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const uploads = getUploads(req);
  let saved = false;

  try {
    const validated: Record<string, any> = SEOPagesSchema.parse(req.body ?? {});
    const doc = await findActive(req.params.id as string);
    const oldImages = getImages(doc);

    // dot notation so updating only "ar" doesn't wipe "en"
    const changes: [string, unknown][] = [];
    for (const [field, value] of Object.entries(validated)) {
      if (value === undefined) continue;
      if (field === "isDeleted") {
        changes.push([field, value]);
        continue;
      }
      for (const [lang, text] of Object.entries(value)) {
        if (text !== undefined) changes.push([`${field}.${lang}`, text]);
      }
    }
    uploads.forEach(({ path, url }) => changes.push([path, url]));

    if (changes.length === 0) {
      throw new appError("No data provided to update", 400);
    }

    changes.forEach(([path, value]) => doc.set(path, value));
    await doc.save();
    saved = true;

    // delete replaced images only after a successful save
    const inUse = getImages(doc);
    await deleteCloudinaryImages(oldImages.filter((u) => !inUse.includes(u)));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "SeoPages updated successfully",
      data: doc,
    });
  } catch (error) {
    if (!saved) await deleteCloudinaryImages(uploads.map((u) => u.url));
    next(error);
  }
};

export const deleteSeoPages = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doc = await findActive(req.params.id as string);
    await doc.deleteOne();
    await deleteCloudinaryImages(getImages(doc));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "SeoPages deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
