import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";

import { appError } from "../../errors/appError";
import {
  updateCareerBenefitsSchema,
  careerBenefitsSchema,
} from "./careerBenifits.validation";
import { CareerBenefits } from "./careerBenifits.model";

type Lang = "en" | "ar";
const FIELDS = ["title", "highlightText", "subTitle"] as const;

// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

const localizeDoc = (doc: any, lang?: unknown) => {
  const obj = doc.toJSON();
  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of FIELDS) {
    obj[field] = pick(obj[field], lang);
  }
  obj.featuresList = (obj.featuresList ?? []).map((p: any) => ({
    ...p,
    title: pick(p.title, lang),
    subTitle: pick(p.subTitle, lang),
  }));
  return obj;
};

const findDuplicate = (titleEn: string, excludeId?: string) =>
  CareerBenefits.exists({
    "title.en": titleEn,
    ...(excludeId && { _id: { $ne: excludeId } }),
  });

export const createCareerBenefits = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = careerBenefitsSchema.parse(req.body);

    if (await findDuplicate(validated.title.en)) {
      return next(new appError("Section already exists", 400));
    }

    const created = await CareerBenefits.create(validated);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Career benefits created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllCareerBenefits = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await CareerBenefits.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Career benefits retrieved successfully"
          : "No data found",
      data: data.map((d) => localizeDoc(d, req.query.lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const getCareerBenefitsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new appError("Invalid id", 400));
    }

    const doc = await CareerBenefits.findById(id);
    if (!doc) {
      return next(new appError("Not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Career benefits retrieved successfully",
      data: localizeDoc(doc, req.query.lang),
    });
  } catch (error) {
    next(error);
  }
};

export const updateCareerBenefits = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      return next(new appError("Invalid id", 400));
    }

    const validated = updateCareerBenefitsSchema.parse(req.body);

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
    if (validated.featuresList) $set.featuresList = validated.featuresList;

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    if (validated.title?.en && (await findDuplicate(validated.title.en, id))) {
      return next(new appError("Section already exists", 400));
    }

    const updated = await CareerBenefits.findByIdAndUpdate(
      id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Career benefits updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCareerBenefits = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new appError("Invalid id", 400));
    }

    const doc = await CareerBenefits.findByIdAndDelete(id);
    if (!doc) {
      return next(new appError("Not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Career benefits deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
