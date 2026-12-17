/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { HomeBanner } from "./homeBanner.model";
import { appError } from "../../errors/appError";
import {
  homeBannerUpdateSchema,
  homeBannerSchema,
} from "./homeBanner.validation";
import { cloudinary } from "../../config/cloudinary";

type Lang = "en" | "ar";
type UploadedFiles = Record<string, Express.Multer.File[]>;

// These fields are { en, ar } objects. `status` is a plain string.
const LOCALIZED_FIELDS = [
  "title",
  "subTitle",
  "highlightText",
  "slidingText",
  "shortDesc",
] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, "counters"] as const;

// "https://res.cloudinary.com/x/video/upload/v123/folder/abc.mp4" -> "folder/abc"
// (same pattern for /image/upload/ URLs)
const getPublicIdFromUrl = (url: string): string | null => {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
  return match ? match[1] : null;
};

// "https://res.cloudinary.com/x/image/upload/..." -> "image"
const getResourceTypeFromUrl = (url: string): "image" | "video" =>
  url.includes("/video/upload/") ? "video" : "image";

// Works for both images and videos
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

// Uploaded files from upload.fields([...]) -> { bgVideo: [file], bannerVideo: [file] }
const getFiles = (req: Request): UploadedFiles =>
  (req.files as UploadedFiles | undefined) ?? {};

// Delete every file uploaded in this request (used on errors / early exits)
const deleteUploadedFiles = async (req: Request) => {
  const all = Object.values(getFiles(req)).flat();
  await Promise.all(all.map((f) => deleteCloudinaryMedia(f.path)));
};

// multipart/form-data can send objects as JSON strings -> parse them safely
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

// ?lang=en|ar -> returns plain strings instead of { en, ar }
const localizeBanner = (banner: any, lang?: string) => {
  const obj = typeof banner.toJSON === "function" ? banner.toJSON() : banner;
  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    obj[field] = obj[field]?.[lang as Lang] ?? obj[field]?.en ?? "";
  }

  obj.counters = (obj.counters ?? []).map((c: any) => ({
    ...c,
    label: c.label?.[lang as Lang] ?? c.label?.en ?? "",
  }));

  return obj;
};

export const createHomeBanner = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const {
      title,
      subTitle,
      highlightText,
      slidingText,
      shortDesc,
      counters,
      status,
    } = parseBody(req.body);

    const files = getFiles(req);
    const bgVideo = files.bgVideo?.[0]?.path; // optional image or video URL
    const bannerVideo = files.bannerVideo?.[0]?.path; // optional image or video URL

    const validatedData = homeBannerSchema.parse({
      title,
      subTitle,
      highlightText,
      slidingText,
      shortDesc,
      counters,
      bgVideo,
      bannerVideo,
      status,
    });

    const existingHomeBanner = await HomeBanner.findOne({
      "title.en": validatedData.title.en,
      "title.ar": validatedData.title.ar,
    });

    if (existingHomeBanner) {
      await deleteUploadedFiles(req);
      return next(new appError("Banner already exists", 400));
    }

    const homeBanner = await HomeBanner.create(validatedData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Banner created successfully",
      data: homeBanner,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

export const getAllHomeBanner = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const status = req.query.status as string | undefined;

    // Optional ?status=active|inactive filter
    const filter: Record<string, unknown> = {};
    if (status === "active" || status === "inactive") {
      filter.status = status;
    }

    const banners = await HomeBanner.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        banners.length > 0
          ? "Banner retrieved successfully"
          : "No banner found",
      data: banners.map((b) => localizeBanner(b, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const homeBannerById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const homeBanner = await HomeBanner.findById(req.params.id);

    if (!homeBanner) {
      return next(new appError("Banner not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Banner retrieved successfully",
      data: localizeBanner(homeBanner, req.query.lang as string | undefined),
    });
  } catch (error) {
    next(error);
  }
};

export const updateHomeBannerById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const homeBannerId = req.params.id;

    const existingBanner = await HomeBanner.findById(homeBannerId);
    if (!existingBanner) {
      await deleteUploadedFiles(req);
      return next(new appError("Home Banner not found", 404));
    }

    const {
      title,
      subTitle,
      highlightText,
      slidingText,
      shortDesc,
      counters,
      status,
    } = parseBody(req.body);

    const files = getFiles(req);
    const newBgVideo = files.bgVideo?.[0]?.path;
    const newBannerVideo = files.bannerVideo?.[0]?.path;

    const validatedData = homeBannerUpdateSchema.parse({
      title,
      subTitle,
      highlightText,
      slidingText,
      shortDesc,
      counters,
      status,
      ...(newBgVideo && { bgVideo: newBgVideo }),
      ...(newBannerVideo && { bannerVideo: newBannerVideo }),
    });

    // Flatten to dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, unknown> = {};
    for (const field of LOCALIZED_FIELDS) {
      const value = validatedData[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`${field}.${lang}`] = value[lang];
        }
      });
    }
    if (validatedData.counters) $set.counters = validatedData.counters;
    if (validatedData.bgVideo) $set.bgVideo = validatedData.bgVideo;
    if (validatedData.bannerVideo) $set.bannerVideo = validatedData.bannerVideo;
    if (validatedData.status) $set.status = validatedData.status;

    if (Object.keys($set).length === 0) {
      await deleteUploadedFiles(req);
      return next(new appError("No data provided to update", 400));
    }

    const updatedHomeBanner = await HomeBanner.findByIdAndUpdate(
      homeBannerId,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updatedHomeBanner) {
      await deleteUploadedFiles(req);
      return next(new appError("Home Banner not found", 404));
    }

    // Delete old media only after successful DB update
    if (newBgVideo && existingBanner.bgVideo) {
      await deleteCloudinaryMedia(existingBanner.bgVideo);
    }
    if (newBannerVideo && existingBanner.bannerVideo) {
      await deleteCloudinaryMedia(existingBanner.bannerVideo);
    }

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Home Banner updated successfully",
      data: updatedHomeBanner,
    });
  } catch (error) {
    await deleteUploadedFiles(req); // don't orphan the new uploads
    next(error);
  }
};

export const deleteHomeBannerById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const homeBanner = await HomeBanner.findByIdAndDelete(req.params.id);

    if (!homeBanner) {
      return next(new appError("Banner not found", 404));
    }

    await deleteCloudinaryMedia(homeBanner.bgVideo);
    await deleteCloudinaryMedia(homeBanner.bannerVideo);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Banner deleted successfully",
      data: homeBanner,
    });
  } catch (error) {
    next(error);
  }
};
