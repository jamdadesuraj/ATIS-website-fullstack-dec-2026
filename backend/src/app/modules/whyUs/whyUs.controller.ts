import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";

import { appError } from "../../errors/appError";
import { updateWhyChooseUsSchema, whyChooseUsSchema } from "./whyUs.validation";
import { WhyChooseUs } from "./whyUs.model";

type Lang = "en" | "ar";
const FIELDS = ["title", "highlightText", "subTitle"] as const;

// form-data may send nested values as JSON strings
const parseJson = (value: unknown, field: string) => {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    throw new appError(`${field} must be valid JSON`, 400);
  }
};

const parseBody = (body: Record<string, unknown> = {}) => ({
  title: parseJson(body.title, "title"),
  highlightText: parseJson(body.highlightText, "highlightText"),
  subTitle: parseJson(body.subTitle, "subTitle"),
  features: parseJson(body.features, "features"),
});

// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

const localizeDoc = (doc: any, lang?: unknown) => {
  const obj = doc.toJSON();
  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of FIELDS) {
    obj[field] = pick(obj[field], lang);
  }
  obj.features = (obj.features ?? []).map((f: any) => ({
    ...f,
    title: pick(f.title, lang),
    desc: pick(f.desc, lang),
  }));
  return obj;
};

const findDuplicate = (titleEn: string, excludeId?: string) =>
  WhyChooseUs.exists({
    "title.en": titleEn,
    isDeleted: { $ne: true },
    ...(excludeId && { _id: { $ne: excludeId } }),
  });

export const createWhyChooseUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = whyChooseUsSchema.parse(parseBody(req.body));

    if (await findDuplicate(validated.title.en)) {
      return next(new appError("Section already exists", 400));
    }

    const created = await WhyChooseUs.create(validated);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Why choose us created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllWhyChooseUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await WhyChooseUs.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Why choose us retrieved successfully"
          : "No data found",
      data: data.map((d) => localizeDoc(d, req.query.lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const getWhyChooseUsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new appError("Invalid id", 400));
    }

    const doc = await WhyChooseUs.findOne({
      _id: id,
      isDeleted: { $ne: true },
    });

    if (!doc) {
      return next(new appError("Not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Why choose us retrieved successfully",
      data: localizeDoc(doc, req.query.lang),
    });
  } catch (error) {
    next(error);
  }
};

export const updateWhyChooseUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      return next(new appError("Invalid id", 400));
    }

    const validated = updateWhyChooseUsSchema.parse(parseBody(req.body));

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, unknown> = {};
    for (const field of FIELDS) {
      const value = validated[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`${field}.${lang}`] = value[lang];
        }
      });
    }
    if (validated.features) $set.features = validated.features;

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    if (validated.title?.en && (await findDuplicate(validated.title.en, id))) {
      return next(new appError("Section already exists", 400));
    }

    const updated = await WhyChooseUs.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Why choose us updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// soft delete, using the isDeleted flag
export const deleteWhyChooseUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new appError("Invalid id", 400));
    }

    const doc = await WhyChooseUs.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } },
      { new: true },
    );

    if (!doc) {
      return next(new appError("Not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Why choose us deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
