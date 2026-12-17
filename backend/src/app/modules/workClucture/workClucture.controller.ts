/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { WorkCulture } from "./workClucture.model";
import { appError } from "../../errors/appError";
import {
  workCultureSchema,
  workCultureUpdateSchema,
  addImagesSchema,
  updateImageSchema,
} from "./workClucture.validation";
import { cloudinary } from "../../config/cloudinary";
import { IImages } from "./workClucture.interface";

type Lang = "en" | "ar";

// These fields are { en, ar } objects
const LOCALIZED_FIELDS = ["title", "highlightText", "subTitle"] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, "imgStatuses"] as const;

// Subdocument = IImages + its own _id
type ImageDoc = IImages & { _id: unknown };

// "https://res.cloudinary.com/x/image/upload/v123/folder/abc.png" -> "folder/abc"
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

// upload.array("imgs") -> req.files is an array, upload.single("img") -> req.file
const getUploadedFiles = (req: Request): Express.Multer.File[] => {
  const list: Express.Multer.File[] = [];
  if (Array.isArray(req.files)) list.push(...req.files);
  if (req.file) list.push(req.file);
  return list;
};

// Delete every file uploaded in this request (used on errors / early exits)
const deleteUploadedFiles = async (req: Request) => {
  await Promise.all(
    getUploadedFiles(req).map((f) => deleteCloudinaryMedia(f.path)),
  );
};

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

// ?lang=en|ar -> plain strings instead of { en, ar }
// ?imgStatus=active|inactive -> only return images with that status
const localizeWorkCulture = (doc: any, lang?: string, imgStatus?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;

  if (imgStatus === "active" || imgStatus === "inactive") {
    obj.imgList = (obj.imgList ?? []).filter(
      (t: IImages) => (t.status ?? "active") === imgStatus,
    );
  }

  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    obj[field] = obj[field]?.[lang as Lang] ?? obj[field]?.en ?? "";
  }
  return obj;
};

// ---------- Section (title / highlightText / subTitle / images) ----------

export const createWorkCulture = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle, imgStatuses } = parseBody(req.body);

    const validatedData = workCultureSchema.parse({
      title,
      highlightText,
      subTitle,
      imgStatuses,
    });

    const existing = await WorkCulture.findOne({
      "title.en": validatedData.title.en,
      "title.ar": validatedData.title.ar,
    });

    if (existing) {
      await deleteUploadedFiles(req);
      return next(new appError("Work culture section already exists", 400));
    }

    // image files map to statuses by index
    const imgList: IImages[] = getUploadedFiles(req).map((file, i) => ({
      img: file.path,
      status: validatedData.imgStatuses?.[i] ?? "active",
    }));

    const workCulture = await WorkCulture.create({
      title: validatedData.title,
      highlightText: validatedData.highlightText,
      subTitle: validatedData.subTitle,
      imgList,
    });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Work culture created successfully",
      data: workCulture,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

export const getAllWorkCulture = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const imgStatus = req.query.imgStatus as string | undefined;

    const list = await WorkCulture.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        list.length > 0
          ? "Work culture retrieved successfully"
          : "No work culture found",
      data: list.map((d) => localizeWorkCulture(d, lang, imgStatus)),
    });
  } catch (error) {
    next(error);
  }
};

export const workCultureById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workCulture = await WorkCulture.findById(req.params.id);

    if (!workCulture) {
      return next(new appError("Work culture not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Work culture retrieved successfully",
      data: localizeWorkCulture(
        workCulture,
        req.query.lang as string | undefined,
        req.query.imgStatus as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

// Updates only the text (title / highlightText / subTitle)
export const updateWorkCultureById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = workCultureUpdateSchema.parse({
      title,
      highlightText,
      subTitle,
    });

    // Dot-notation so updating only "ar" doesn't wipe "en"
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

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await WorkCulture.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Work culture not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Work culture updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteWorkCultureById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workCulture = await WorkCulture.findByIdAndDelete(req.params.id);

    if (!workCulture) {
      return next(new appError("Work culture not found", 404));
    }

    // remove every image of this section from Cloudinary
    await Promise.all(
      (workCulture.imgList ?? []).map((item) =>
        deleteCloudinaryMedia(item.img),
      ),
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Work culture deleted successfully",
      data: workCulture,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- Single image ----------

// POST /:id/images  (field: imgs, up to 12 files)
export const addWorkCultureImages = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const files = getUploadedFiles(req);

    if (files.length === 0) {
      return next(new appError("At least one image is required", 400));
    }

    const { imgStatuses } = addImagesSchema.parse(parseBody(req.body));

    const newImages: IImages[] = files.map((file, i) => ({
      img: file.path,
      status: imgStatuses?.[i] ?? "active",
    }));

    const updated = await WorkCulture.findByIdAndUpdate(
      req.params.id,
      { $push: { imgList: { $each: newImages } } },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFiles(req);
      return next(new appError("Work culture not found", 404));
    }

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Images added successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

// PATCH /:id/images/:imageId  (optional new image in field "img", optional status)
export const updateWorkCultureImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, imageId } = req.params;

    const existing = await WorkCulture.findOne({
      _id: id,
      "imgList._id": imageId,
    });
    if (!existing) {
      await deleteUploadedFiles(req);
      return next(new appError("Image not found", 404));
    }

    const oldImg = (existing.imgList as ImageDoc[]).find(
      (t) => String(t._id) === imageId,
    )?.img;

    const newImg = req.file?.path;

    const validatedData = updateImageSchema.parse({
      status: req.body.status,
      ...(newImg && { img: newImg }),
    });

    const $set: Record<string, unknown> = {};
    if (validatedData.img) $set["imgList.$.img"] = validatedData.img;
    if (validatedData.status) $set["imgList.$.status"] = validatedData.status;

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await WorkCulture.findOneAndUpdate(
      { _id: id, "imgList._id": imageId },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFiles(req);
      return next(new appError("Image not found", 404));
    }

    // Delete old image only after a successful DB update
    if (newImg && oldImg) await deleteCloudinaryMedia(oldImg);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Image updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

// DELETE /:id/images/:imageId
export const deleteWorkCultureImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, imageId } = req.params;

    const existing = await WorkCulture.findOne({
      _id: id,
      "imgList._id": imageId,
    });
    if (!existing) {
      return next(new appError("Image not found", 404));
    }

    const img = (existing.imgList as ImageDoc[]).find(
      (t) => String(t._id) === imageId,
    )?.img;

    const updated = await WorkCulture.findByIdAndUpdate(
      id,
      { $pull: { imgList: { _id: imageId } } },
      { new: true },
    );

    await deleteCloudinaryMedia(img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Image deleted successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
