import { NextFunction, Request, Response } from "express";
import { AboutUs } from "./about.model";
import { aboutUsSchema, aboutUsUpdateSchema } from "./about.validation";
import { appError } from "../../errors/appError";
import {
  deleteCloudinaryImage,
  parseJson,
} from "../../utils/cloudinary.helpers";

type Lang = "en" | "ar";

// These fields are { en, ar } objects
const LOCALIZED_FIELDS = [
  "title",
  "subTitle",
  "highlightsTitle",
  "shortDesc",
] as const;

// upload.single("img") -> the Cloudinary URL of the uploaded file
const getUploadedImg = (req: Request) => req.file?.path;

// Remove the file uploaded in this request (used on errors / early exits)
const cleanupUpload = async (req: Request) => {
  const path = getUploadedImg(req);
  if (path) await deleteCloudinaryImage(path);
};

const pickLocalizedFromBody = (body: Record<string, any>) =>
  Object.fromEntries(LOCALIZED_FIELDS.map((f) => [f, body[f]]));

// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

const localizeDoc = (doc: any, lang?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    if (obj[field]) obj[field] = pick(obj[field], lang);
  }
  obj.highlights = (obj.highlights ?? []).map((h: any) => ({
    ...h,
    title: pick(h.title, lang),
    desc: pick(h.desc, lang),
  }));
  return obj;
};

export const createAboutUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const img = getUploadedImg(req);

    if (!img) {
      return next(new appError("Image (img) is required", 400));
    }

    const validateData = aboutUsSchema.parse({
      ...pickLocalizedFromBody(req.body),
      highlights: parseJson(req.body.highlights, "highlights"),
      img,
    });

    const existing = await AboutUs.findOne({
      "title.en": validateData.title.en,
      isDeleted: { $ne: true },
    });

    if (existing) {
      await cleanupUpload(req);
      return next(new appError("About Us already exists", 400));
    }

    const created = await AboutUs.create(validateData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "About Us created successfully",
      data: created,
    });
  } catch (error) {
    await cleanupUpload(req);
    next(error);
  }
};

export const getAboutUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const data = await AboutUs.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "About us retrieved successfully"
          : "No about us found",
      data: data.map((d) => localizeDoc(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const updateAboutUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await AboutUs.findById(req.params.id);
    if (!existing) {
      await cleanupUpload(req);
      return next(new appError("About us not found", 404));
    }

    const newImg = getUploadedImg(req);

    const validated = aboutUsUpdateSchema.parse({
      ...pickLocalizedFromBody(req.body),
      highlights: parseJson(req.body.highlights, "highlights"),
      img: newImg,
    });

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, unknown> = {};
    for (const field of LOCALIZED_FIELDS) {
      const value = validated[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`${field}.${lang}`] = value[lang];
        }
      });
    }
    if (validated.highlights) $set.highlights = validated.highlights;
    if (validated.img) $set.img = validated.img;

    if (Object.keys($set).length === 0) {
      await cleanupUpload(req);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await AboutUs.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await cleanupUpload(req);
      return next(new appError("About us not found", 404));
    }

    // Delete the replaced image only after a successful DB update
    if (newImg && existing.img) {
      await deleteCloudinaryImage(existing.img);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "About us updated successfully",
      data: updated,
    });
  } catch (error) {
    await cleanupUpload(req); // don't orphan the new upload
    next(error);
  }
};
