/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { Testimonials } from "./testimonials.model";
import { appError } from "../../errors/appError";
import {
  testimonialsSchema,
  testimonialsUpdateSchema,
  addReviewSchema,
  updateReviewSchema,
} from "./testimonials.validation";
import { IReviews } from "./testimonials.interface";
import { cloudinary } from "../../config/cloudinary";

type Lang = "en" | "ar";

// Section fields that are { en, ar } objects
const LOCALIZED_FIELDS = ["title", "highlightText", "subTitle"] as const;

// Review fields that are { en, ar } objects
const REVIEW_LOCALIZED_FIELDS = ["name", "designation", "desc"] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, ...REVIEW_LOCALIZED_FIELDS] as const;

// Subdocument = IReviews + its own _id
type ReviewDoc = IReviews & { _id: unknown };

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

// upload.single("img") -> the Cloudinary URL of the uploaded file
const getUploadedImg = (req: Request) => req.file?.path;

// Remove the file uploaded in this request (used on errors / early exits)
const cleanupUpload = async (req: Request) => {
  await deleteCloudinaryMedia(getUploadedImg(req));
};

// multipart/form-data may send objects as JSON strings -> parse them safely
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

// ?lang=en|ar -> plain strings instead of { en, ar }
// ?status=active|inactive -> only return reviews with that status
const localizeTestimonials = (doc: any, lang?: string, status?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;

  if (status === "active" || status === "inactive") {
    obj.reviewList = (obj.reviewList ?? []).filter(
      (r: IReviews) => (r.status ?? "active") === status,
    );
  }

  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    obj[field] = pick(obj[field], lang);
  }
  obj.reviewList = (obj.reviewList ?? []).map((r: any) => {
    const review = { ...r };
    for (const field of REVIEW_LOCALIZED_FIELDS) {
      review[field] = pick(r[field], lang);
    }
    return review;
  });
  return obj;
};

// ---------- Section (title / highlightText / subTitle) ----------

export const createTestimonials = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = testimonialsSchema.parse({
      title,
      highlightText,
      subTitle,
    });

    const existing = await Testimonials.findOne({
      "title.en": validatedData.title.en,
      "title.ar": validatedData.title.ar,
    });

    if (existing) {
      return next(new appError("Testimonials section already exists", 400));
    }

    const testimonials = await Testimonials.create(validatedData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Testimonials created successfully",
      data: testimonials,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllTestimonials = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const status = req.query.status as string | undefined;

    const list = await Testimonials.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        list.length > 0
          ? "Testimonials retrieved successfully"
          : "No testimonials found",
      data: list.map((d) => localizeTestimonials(d, lang, status)),
    });
  } catch (error) {
    next(error);
  }
};

export const testimonialsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const testimonials = await Testimonials.findById(req.params.id);

    if (!testimonials) {
      return next(new appError("Testimonials not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Testimonials retrieved successfully",
      data: localizeTestimonials(
        testimonials,
        req.query.lang as string | undefined,
        req.query.status as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

// Updates only the section text (title / highlightText / subTitle)
export const updateTestimonialsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = testimonialsUpdateSchema.parse({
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

    const updated = await Testimonials.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Testimonials not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Testimonials updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTestimonialsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const testimonials = await Testimonials.findByIdAndDelete(req.params.id);

    if (!testimonials) {
      return next(new appError("Testimonials not found", 404));
    }

    // remove every reviewer image of this section from Cloudinary
    await Promise.all(
      (testimonials.reviewList ?? []).map((review) =>
        deleteCloudinaryMedia(review.img),
      ),
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Testimonials deleted successfully",
      data: testimonials,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- Single review ----------

// POST /:id/reviews  (fields: name, designation, desc, starRating, status?, img?)
export const addReview = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, designation, desc, starRating, status } = parseBody(req.body);

    const validatedData = addReviewSchema.parse({
      name,
      designation,
      desc,
      starRating,
      status,
      img: getUploadedImg(req),
    });

    const updated = await Testimonials.findByIdAndUpdate(
      req.params.id,
      { $push: { reviewList: validatedData } },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await cleanupUpload(req);
      return next(new appError("Testimonials not found", 404));
    }

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Review added successfully",
      data: updated,
    });
  } catch (error) {
    await cleanupUpload(req);
    next(error);
  }
};

// PATCH /:id/reviews/:reviewId  (any of the review fields, optional new img)
export const updateReview = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, reviewId } = req.params;

    const existing = await Testimonials.findOne({
      _id: id,
      "reviewList._id": reviewId,
    });
    if (!existing) {
      await cleanupUpload(req);
      return next(new appError("Review not found", 404));
    }

    const oldImg = (existing.reviewList as ReviewDoc[]).find(
      (r) => String(r._id) === reviewId,
    )?.img;

    const newImg = getUploadedImg(req);
    const { name, designation, desc, starRating, status } = parseBody(req.body);

    const validatedData = updateReviewSchema.parse({
      name,
      designation,
      desc,
      starRating,
      status,
      img: newImg,
    });

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, unknown> = {};
    for (const field of REVIEW_LOCALIZED_FIELDS) {
      const value = validatedData[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`reviewList.$.${field}.${lang}`] = value[lang];
        }
      });
    }
    if (validatedData.starRating !== undefined) {
      $set["reviewList.$.starRating"] = validatedData.starRating;
    }
    if (validatedData.status) {
      $set["reviewList.$.status"] = validatedData.status;
    }
    if (validatedData.img) $set["reviewList.$.img"] = validatedData.img;

    if (Object.keys($set).length === 0) {
      await cleanupUpload(req);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Testimonials.findOneAndUpdate(
      { _id: id, "reviewList._id": reviewId },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await cleanupUpload(req);
      return next(new appError("Review not found", 404));
    }

    // Delete the old image only after a successful DB update
    if (newImg && oldImg) await deleteCloudinaryMedia(oldImg);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Review updated successfully",
      data: updated,
    });
  } catch (error) {
    await cleanupUpload(req);
    next(error);
  }
};

// DELETE /:id/reviews/:reviewId
export const deleteReview = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, reviewId } = req.params;

    const existing = await Testimonials.findOne({
      _id: id,
      "reviewList._id": reviewId,
    });
    if (!existing) {
      return next(new appError("Review not found", 404));
    }

    const img = (existing.reviewList as ReviewDoc[]).find(
      (r) => String(r._id) === reviewId,
    )?.img;

    const updated = await Testimonials.findByIdAndUpdate(
      id,
      { $pull: { reviewList: { _id: reviewId } } },
      { new: true },
    );

    await deleteCloudinaryMedia(img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Review deleted successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
