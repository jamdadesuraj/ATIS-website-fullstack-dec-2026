/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { AITrasformation } from "./aiTrasformation.model";
import { appError } from "../../errors/appError";
import {
  aiTrasformationSchema,
  aiTrasformationUpdateSchema,
  createSectionSchema,
  updateSectionSchema,
} from "./aiTrasformation.validation";
import { cloudinary } from "../../config/cloudinary";

type Lang = "en" | "ar";
type UploadedFiles = Record<string, Express.Multer.File[]>;

const SECTION_FIELDS = ["title", "highlightText", "subTitle"] as const;

// These item fields are { en, ar } objects. `status` is a plain string.
const LOCALIZED_FIELDS = [
  "title",
  "subTitle",
  "name",
  "desc",
  "strategyTitle",
  "highlightText",
  "strategySubTitle",
] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, "includes", "strategies"] as const;

const isLang = (v: unknown): v is Lang => v === "en" || v === "ar";

// "https://res.cloudinary.com/x/image/upload/v123/folder/abc.jpg" -> "folder/abc"
const getPublicIdFromUrl = (url: string): string | null => {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
  return match ? match[1] : null;
};

const getResourceTypeFromUrl = (url: string): "image" | "video" =>
  url.includes("/video/upload/") ? "video" : "image";

const deleteCloudinaryMedia = async (url?: string) => {
  if (!url) return;
  try {
    const publicId = getPublicIdFromUrl(url);
    if (publicId) {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: getResourceTypeFromUrl(url),
      });
    }
  } catch (err) {
    console.error("Cloudinary media deletion failed:", err);
  }
};

// Uploaded files from upload.fields([...]):
// { img: [file], strategyImg0: [file], strategyImg1: [file], ... }
const getFiles = (req: Request): UploadedFiles =>
  (req.files as UploadedFiles | undefined) ?? {};

// URLs of every file uploaded in this request
const getUploadedUrls = (req: Request): string[] =>
  Object.values(getFiles(req))
    .flat()
    .map((f) => f.path);

// Delete a list of URLs (duplicates removed)
const deleteMany = async (urls: (string | undefined)[]) => {
  const unique = Array.from(new Set(urls.filter((u): u is string => !!u)));
  await Promise.all(unique.map((u) => deleteCloudinaryMedia(u)));
};

// New image for strategy card number `index`, if one was uploaded
const getStrategyFile = (files: UploadedFiles, index: number) =>
  files[`strategyImg${index}`]?.[0]?.path;

// multipart/form-data sends objects as JSON strings -> parse them safely
const parseJson = (value: unknown) => {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const parseBody = (body: Record<string, any>) => {
  const out: Record<string, any> = { ...body };
  for (const field of JSON_FIELDS) {
    if (out[field] !== undefined) out[field] = parseJson(out[field]);
  }
  return out;
};

const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

// plain item object -> plain strings for the chosen language
const localizeItemObj = (obj: any, lang?: string) => {
  if (!isLang(lang)) return obj;

  for (const field of LOCALIZED_FIELDS) {
    obj[field] = pick(obj[field], lang);
  }

  obj.includes = (obj.includes ?? []).map((i: any) => ({
    ...i,
    label: pick(i.label, lang),
  }));

  obj.strategies = (obj.strategies ?? []).map((s: any) => ({
    ...s,
    name: pick(s.name, lang),
  }));

  return obj;
};

// ?lang=en|ar -> plain strings instead of { en, ar }
// ?status=active|inactive -> only items with that status
const localizeSection = (doc: any, lang?: string, status?: string) => {
  const obj = doc.toJSON();

  obj.trasformation = (obj.trasformation ?? [])
    .filter((t: any) =>
      status === "active" || status === "inactive" ? t.status === status : true,
    )
    .map((t: any) => localizeItemObj(t, lang));

  if (isLang(lang)) {
    for (const field of SECTION_FIELDS) {
      obj[field] = pick(obj[field], lang);
    }
  }
  return obj;
};

const findSection = async () => {
  const section = await AITrasformation.findOne();
  if (!section) {
    throw new appError(
      "AI Trasformation section not found. Create it first",
      404,
    );
  }
  return section;
};

const findItem = (section: any, itemId: string) => {
  if (!mongoose.isValidObjectId(itemId)) {
    throw new appError("Invalid AI Trasformation id", 400);
  }
  const item = section.trasformation.find((t: any) => String(t._id) === itemId);
  if (!item) throw new appError("AI Trasformation not found", 404);
  return item;
};

/* =====================  SECTION  ===================== */

export const createSection = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = createSectionSchema.parse(req.body);

    const exists = await AITrasformation.exists({});
    if (exists) {
      throw new appError("AI Trasformation section already exists", 400);
    }

    const created = await AITrasformation.create({
      ...validated,
      trasformation: [],
    });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "AI Trasformation section created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getAITrasformation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const section = await AITrasformation.findOne();

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: section
        ? "AI Trasformation retrieved successfully"
        : "No AI Trasformation found",
      data: section
        ? localizeSection(
            section,
            req.query.lang as string | undefined,
            req.query.status as string | undefined,
          )
        : null,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSection = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = updateSectionSchema.parse(req.body);
    const section = await findSection();

    // Flatten to dot-notation so updating only "ar" doesn't wipe "en"
    const changes: Record<string, unknown> = {};
    for (const field of SECTION_FIELDS) {
      const value = validated[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          changes[`${field}.${lang}`] = value[lang];
        }
      });
    }

    if (Object.keys(changes).length === 0) {
      throw new appError("No data provided to update", 400);
    }

    Object.entries(changes).forEach(([path, value]) => {
      section.set(path, value);
    });
    const updated = await section.save();

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "AI Trasformation section updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/* =====================  ITEMS (trasformation[])  ===================== */

export const createTrasformation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let saved = false;

  try {
    const {
      title,
      subTitle,
      name,
      desc,
      includes,
      strategyTitle,
      highlightText,
      strategySubTitle,
      strategies,
      status,
    } = parseBody(req.body);

    const files = getFiles(req);
    const img = files.img?.[0]?.path; // optional banner image

    const validatedData = aiTrasformationSchema.parse({
      title,
      subTitle,
      name,
      desc,
      includes,
      img,
      strategyTitle,
      highlightText,
      strategySubTitle,
      strategies,
      status,
    });

    // Card images come only from uploaded files (strategyImg0, strategyImg1, ...)
    const finalStrategies = (validatedData.strategies ?? []).map((s, i) => ({
      name: s.name,
      img: getStrategyFile(files, i),
    }));

    const section = await findSection();

    const duplicate = section.trasformation.some(
      (t) =>
        t.title.en === validatedData.title.en &&
        t.title.ar === validatedData.title.ar,
    );
    if (duplicate) {
      throw new appError("AI Trasformation already exists", 400);
    }

    section.trasformation.push({
      ...validatedData,
      strategies: finalStrategies,
    } as any);
    const updated = await section.save();
    saved = true;

    const created = updated.trasformation[updated.trasformation.length - 1];

    // Remove uploads that were not used (e.g. image for a card that doesn't exist)
    const used = new Set<string | undefined>([
      img,
      ...finalStrategies.map((s) => s.img),
    ]);
    await deleteMany(getUploadedUrls(req).filter((u) => !used.has(u)));

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "AI Trasformation created successfully",
      data: created,
    });
  } catch (error) {
    if (!saved) await deleteMany(getUploadedUrls(req)); // don't orphan uploads
    next(error);
  }
};

export const getTrasformationById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const section = await findSection();
    const item = findItem(section, req.params.trasformationId as string);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "AI Trasformation retrieved successfully",
      data: localizeItemObj(
        item.toJSON(),
        req.query.lang as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

export const updateTrasformation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let saved = false;

  try {
    const section = await findSection();
    const item = findItem(section, req.params.trasformationId as string);

    // images this item owns before the update
    const oldImages: (string | undefined)[] = [
      item.img,
      ...(item.strategies ?? []).map((s: any) => s.img),
    ];

    const {
      title,
      subTitle,
      name,
      desc,
      includes,
      strategyTitle,
      highlightText,
      strategySubTitle,
      strategies,
      status,
    } = parseBody(req.body);

    const files = getFiles(req);
    const newImg = files.img?.[0]?.path;

    const validatedData = aiTrasformationUpdateSchema.parse({
      title,
      subTitle,
      name,
      desc,
      includes,
      strategyTitle,
      highlightText,
      strategySubTitle,
      strategies,
      status,
      ...(newImg && { img: newImg }),
    });

    // Flatten to dot-notation so updating only "ar" doesn't wipe "en"
    const changes: Record<string, unknown> = {};
    for (const field of LOCALIZED_FIELDS) {
      const value = validatedData[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          changes[`${field}.${lang}`] = value[lang];
        }
      });
    }

    if (validatedData.includes) changes.includes = validatedData.includes;
    if (validatedData.img) changes.img = validatedData.img;
    if (validatedData.status) changes.status = validatedData.status;

    // Cards: a new file wins; otherwise keep the old image, but only if the
    // URL really belongs to this item
    if (validatedData.strategies) {
      const ownUrls = new Set(
        (item.strategies ?? [])
          .map((s: any) => s.img)
          .filter((u: unknown): u is string => !!u),
      );

      changes.strategies = validatedData.strategies.map((s, i) => ({
        name: s.name,
        img:
          getStrategyFile(files, i) ??
          (s.img && ownUrls.has(s.img) ? s.img : undefined),
      }));
    }

    if (Object.keys(changes).length === 0) {
      throw new appError("No data provided to update", 400);
    }

    Object.entries(changes).forEach(([path, value]) => {
      item.set(path, value);
    });

    await section.save(); // runs all schema validators
    saved = true;

    // After a successful update, delete every image that is no longer used:
    // replaced banner, replaced / removed card images, and unused uploads
    const keep = new Set<string>(
      [item.img, ...(item.strategies ?? []).map((s: any) => s.img)].filter(
        (u): u is string => !!u,
      ),
    );

    await deleteMany(
      [...oldImages, ...getUploadedUrls(req)].filter(
        (u) => !!u && !keep.has(u as string),
      ),
    );

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "AI Trasformation updated successfully",
      data: item,
    });
  } catch (error) {
    if (!saved) await deleteMany(getUploadedUrls(req)); // don't orphan the new uploads
    next(error);
  }
};

export const deleteTrasformation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const section = await findSection();
    const item = findItem(section, req.params.trasformationId as string);

    const removed = item.toJSON();
    const images: (string | undefined)[] = [
      item.img,
      ...(item.strategies ?? []).map((s: any) => s.img),
    ];

    (section.trasformation as any).pull(item._id);
    await section.save();

    await deleteMany(images);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "AI Trasformation deleted successfully",
      data: removed,
    });
  } catch (error) {
    next(error);
  }
};
