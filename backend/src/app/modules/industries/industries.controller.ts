/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";

import { appError } from "../../errors/appError";
import { cleanHtml } from "../../utils/sanitize.helpers";
import {
  deleteCloudinaryImages,
  parseJson,
} from "../../utils/cloudinary.helpers";
import {
  createSectionSchema,
  industrySchema,
  updateIndustrySchema,
  updateSectionSchema,
} from "./industries.validation";
import { Industries } from "./industries.model";

type Lang = "en" | "ar";

const SECTION_FIELDS = ["title", "highlightText", "subTitle"] as const;

const LOCALIZED_FIELDS = [
  "title",
  "highlightText",
  "subTitle",
  "shortDesc",
  "challengesTitle",
  "whyTitle",
  "desc",
] as const;

const ARRAY_FIELDS = ["challenges", "Why", "counter"] as const;

const isLang = (v: unknown): v is Lang => v === "en" || v === "ar";

// uploaded file with upload.single("img")
const getUploads = (req: Request): string[] =>
  req.file ? [req.file.path] : [];

// text fields come from bracket notation; arrays come as JSON strings in form-data
const readIndustryBody = (body: Record<string, any>) => ({
  ...Object.fromEntries(LOCALIZED_FIELDS.map((f) => [f, body[f]])),
  ...Object.fromEntries(ARRAY_FIELDS.map((f) => [f, parseJson(body[f], f)])),
  isDeleted: body.isDeleted,
});

const pick = (value: any, lang: Lang) => value?.[lang] || value?.en || "";

// plain industry object -> plain strings for the chosen language
const localizeIndustryObj = (obj: any, lang?: string) => {
  if (!isLang(lang)) return obj;

  for (const field of LOCALIZED_FIELDS) {
    if (obj[field]) obj[field] = pick(obj[field], lang);
  }
  obj.challenges = (obj.challenges ?? []).map((r: any) => ({
    label: pick(r.label, lang),
  }));
  obj.Why = (obj.Why ?? []).map((r: any) => ({
    label: pick(r.label, lang),
  }));
  obj.counter = (obj.counter ?? []).map((r: any) => ({
    label: pick(r.label, lang),
    value: pick(r.value, lang),
  }));
  return obj;
};

// ?lang=en|ar -> plain strings instead of { en, ar }
const localizeSection = (doc: any, lang?: string) => {
  const obj = doc.toJSON();
  obj.industry = (obj.industry ?? [])
    .filter((i: any) => !i.isDeleted)
    .map((i: any) => localizeIndustryObj(i, lang));

  if (isLang(lang)) {
    for (const field of SECTION_FIELDS) {
      if (obj[field]) obj[field] = pick(obj[field], lang);
    }
  }
  return obj;
};

const findSection = async () => {
  const section = await Industries.findOne({ isDeleted: { $ne: true } });
  if (!section) {
    throw new appError("Industries section not found. Create it first", 404);
  }
  return section;
};

const findItem = (section: any, industryId: string) => {
  if (!mongoose.isValidObjectId(industryId)) {
    throw new appError("Invalid industry id", 400);
  }
  const item = section.industry.find(
    (i: any) => String(i._id) === industryId && !i.isDeleted,
  );
  if (!item) throw new appError("Industry not found", 404);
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

    const exists = await Industries.exists({ isDeleted: { $ne: true } });
    if (exists) {
      throw new appError("Industries section already exists", 400);
    }

    const created = await Industries.create({ ...validated, industry: [] });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Industries section created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getIndustries = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const section = await Industries.findOne({ isDeleted: { $ne: true } });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: section
        ? "Industries retrieved successfully"
        : "No industries found",
      data: section
        ? localizeSection(section, req.query.lang as string | undefined)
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

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const changes: Record<string, unknown> = {};
    for (const field of SECTION_FIELDS) {
      const value = validated[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        const text = value[lang];
        if (text !== undefined) changes[`${field}.${lang}`] = text;
      });
    }
    if (validated.isDeleted !== undefined) {
      changes.isDeleted = validated.isDeleted;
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
      message: "Industries section updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/* =====================  INDUSTRY ITEMS  ===================== */

export const createIndustry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const uploads = getUploads(req);
  let saved = false;

  try {
    const [img] = uploads;
    if (!img) {
      throw new appError("Image is required", 400);
    }

    const validated = industrySchema.parse({
      ...readIndustryBody(req.body),
      img,
    });

    const section = await findSection();

    const duplicate = section.industry.some(
      (i) => !i.isDeleted && i.title.en === validated.title.en,
    );
    if (duplicate) {
      throw new appError("Industry already exists", 400);
    }

    if (validated.desc) {
      validated.desc = {
        en: cleanHtml(validated.desc.en),
        ar: cleanHtml(validated.desc.ar),
      };
    }

    section.industry.push(validated as any);
    const updated = await section.save();
    saved = true;

    const created = updated.industry[updated.industry.length - 1];

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Industry created successfully",
      data: created,
    });
  } catch (error) {
    if (!saved) await deleteCloudinaryImages(uploads); // don't orphan uploads
    next(error);
  }
};

export const getIndustryById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const section = await findSection();
    const item = findItem(section, req.params.industryId as string);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Industry retrieved successfully",
      data: localizeIndustryObj(
        item.toJSON(),
        req.query.lang as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

export const updateIndustry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const uploads = getUploads(req);
  let saved = false;

  try {
    const section = await findSection();
    const item = findItem(section, req.params.industryId as string);

    const validated = updateIndustrySchema.parse(readIndustryBody(req.body));
    const oldImg: string = item.img;

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const changes: Record<string, unknown> = {};
    for (const field of LOCALIZED_FIELDS) {
      const value = validated[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        const text = value[lang];
        if (text === undefined) return;
        changes[`${field}.${lang}`] = field === "desc" ? cleanHtml(text) : text;
      });
    }
    for (const field of ARRAY_FIELDS) {
      if (validated[field]) changes[field] = validated[field];
    }
    if (validated.isDeleted !== undefined) {
      changes.isDeleted = validated.isDeleted;
    }
    if (uploads[0]) changes.img = uploads[0];

    if (Object.keys(changes).length === 0) {
      throw new appError("No data provided to update", 400);
    }

    Object.entries(changes).forEach(([path, value]) => {
      item.set(path, value);
    });

    await section.save(); // runs all schema validators
    saved = true;

    // Delete the replaced image only after a successful DB update
    if (uploads[0] && oldImg) {
      await deleteCloudinaryImages([oldImg]);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Industry updated successfully",
      data: item,
    });
  } catch (error) {
    if (!saved) await deleteCloudinaryImages(uploads); // don't orphan new uploads
    next(error);
  }
};

export const deleteIndustry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const section = await findSection();
    const item = findItem(section, req.params.industryId as string);

    const removed = item.toJSON();
    const img: string = item.img;

    (section.industry as any).pull(item._id);
    await section.save();

    await deleteCloudinaryImages([img]);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Industry deleted successfully",
      data: removed,
    });
  } catch (error) {
    next(error);
  }
};
