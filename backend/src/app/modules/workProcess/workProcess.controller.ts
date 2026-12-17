import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";

import { appError } from "../../errors/appError";
import {
  updateWorkProcessSchema,
  workProcessSchema,
} from "./workProcess.validation";
import { WorkProcess } from "./workProcess.model";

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
  obj.processList = (obj.processList ?? []).map((p: any) => ({
    ...p,
    title: pick(p.title, lang),
    subTitle: pick(p.subTitle, lang),
  }));
  return obj;
};

const findDuplicate = (titleEn: string, excludeId?: string) =>
  WorkProcess.exists({
    "title.en": titleEn,
    ...(excludeId && { _id: { $ne: excludeId } }),
  });

export const createWorkProcess = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = workProcessSchema.parse(req.body);

    if (await findDuplicate(validated.title.en)) {
      return next(new appError("Section already exists", 400));
    }

    const created = await WorkProcess.create(validated);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Work process created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllWorkProcess = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await WorkProcess.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Work process retrieved successfully"
          : "No data found",
      data: data.map((d) => localizeDoc(d, req.query.lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkProcessById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new appError("Invalid id", 400));
    }

    const doc = await WorkProcess.findById(id);
    if (!doc) {
      return next(new appError("Not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Work process retrieved successfully",
      data: localizeDoc(doc, req.query.lang),
    });
  } catch (error) {
    next(error);
  }
};

export const updateWorkProcess = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      return next(new appError("Invalid id", 400));
    }

    const validated = updateWorkProcessSchema.parse(req.body);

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
    if (validated.processList) $set.processList = validated.processList;

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    if (validated.title?.en && (await findDuplicate(validated.title.en, id))) {
      return next(new appError("Section already exists", 400));
    }

    const updated = await WorkProcess.findByIdAndUpdate(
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
      message: "Work process updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteWorkProcess = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new appError("Invalid id", 400));
    }

    const doc = await WorkProcess.findByIdAndDelete(id);
    if (!doc) {
      return next(new appError("Not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Work process deleted successfully",
      data: doc,
    });
  } catch (error) {
    next(error);
  }
};
