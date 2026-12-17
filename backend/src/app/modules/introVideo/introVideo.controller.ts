/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { IntroVideo } from "./introVideo.model";
import { appError } from "../../errors/appError";
import {
  introVideoSchema,
  introVideoUpdateSchema,
} from "./introVideo.validation";
import { cloudinary } from "../../config/cloudinary";

type Lang = "en" | "ar";

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = ["text"] as const;

// "https://res.cloudinary.com/x/video/upload/v123/folder/abc.mp4" -> "folder/abc"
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

// Delete the file uploaded in this request (used on errors / early exits)
const deleteUploadedFile = async (req: Request) => {
  await deleteCloudinaryMedia(req.file?.path);
};

// multipart/form-data sends arrays as JSON strings -> parse them safely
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

// ?lang=en|ar -> every title becomes a plain string instead of { en, ar }
const localizeIntroVideo = (doc: any, lang?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
  if (lang !== "en" && lang !== "ar") return obj;

  obj.text = (obj.text ?? []).map((t: any) => ({
    ...t,
    title: t.title?.[lang as Lang] ?? t.title?.en ?? "",
  }));

  return obj;
};

export const createIntroVideo = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { text } = parseBody(req.body);
    const bgVideo = req.file?.path; // optional video URL

    const validatedData = introVideoSchema.parse({ text, bgVideo });

    // the page uses a single intro video document
    const existing = await IntroVideo.findOne();
    if (existing) {
      await deleteUploadedFile(req);
      return next(new appError("Intro video already exists", 400));
    }

    const introVideo = await IntroVideo.create(validatedData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Intro video created successfully",
      data: introVideo,
    });
  } catch (error) {
    await deleteUploadedFile(req);
    next(error);
  }
};

export const getAllIntroVideo = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;

    const list = await IntroVideo.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        list.length > 0
          ? "Intro video retrieved successfully"
          : "No intro video found",
      data: list.map((d) => localizeIntroVideo(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const introVideoById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const introVideo = await IntroVideo.findById(req.params.id);

    if (!introVideo) {
      return next(new appError("Intro video not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Intro video retrieved successfully",
      data: localizeIntroVideo(
        introVideo,
        req.query.lang as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

export const updateIntroVideoById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    const existing = await IntroVideo.findById(id);
    if (!existing) {
      await deleteUploadedFile(req);
      return next(new appError("Intro video not found", 404));
    }

    const { text } = parseBody(req.body);
    const newBgVideo = req.file?.path;

    const validatedData = introVideoUpdateSchema.parse({
      text,
      ...(newBgVideo && { bgVideo: newBgVideo }),
    });

    const $set: Record<string, unknown> = {};
    if (validatedData.text) $set.text = validatedData.text; // replaces the whole list
    if (validatedData.bgVideo) $set.bgVideo = validatedData.bgVideo;

    if (Object.keys($set).length === 0) {
      await deleteUploadedFile(req);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await IntroVideo.findByIdAndUpdate(
      id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFile(req);
      return next(new appError("Intro video not found", 404));
    }

    // Delete old video only after a successful DB update
    if (newBgVideo && existing.bgVideo) {
      await deleteCloudinaryMedia(existing.bgVideo);
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Intro video updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFile(req); // don't orphan the new upload
    next(error);
  }
};

export const deleteIntroVideoById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const introVideo = await IntroVideo.findByIdAndDelete(req.params.id);

    if (!introVideo) {
      return next(new appError("Intro video not found", 404));
    }

    await deleteCloudinaryMedia(introVideo.bgVideo);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Intro video deleted successfully",
      data: introVideo,
    });
  } catch (error) {
    next(error);
  }
};
