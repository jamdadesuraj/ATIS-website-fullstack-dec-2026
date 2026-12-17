import { NextFunction, Request, Response } from "express";
import { Awards } from "./awards.model";
import { appError } from "../../errors/appError";
import {
  awardsSchema,
  awardsUpdateSchema,
  addAwardSchema,
  updateAwardSchema,
} from "./awards.validation";
import { IAwardsList } from "./awards.interface";

type Lang = "en" | "ar";

// Section fields that are { en, ar } objects
const LOCALIZED_FIELDS = ["title", "highlightText", "subTitle"] as const;

// Award fields that are { en, ar } objects
const AWARD_LOCALIZED_FIELDS = ["yr", "title", "subTitle"] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [
  ...LOCALIZED_FIELDS,
  ...AWARD_LOCALIZED_FIELDS,
  "awardsList",
] as const;

// Subdocument = IAwardsList + its own _id
type AwardDoc = IAwardsList & { _id: unknown };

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
// ?status=active|inactive -> only return awards with that status
const localizeAwards = (doc: any, lang?: string, status?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;

  if (status === "active" || status === "inactive") {
    obj.awardsList = (obj.awardsList ?? []).filter(
      (a: IAwardsList) => (a.status ?? "active") === status,
    );
  }

  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    obj[field] = pick(obj[field], lang);
  }
  obj.awardsList = (obj.awardsList ?? []).map((a: any) => {
    const award = { ...a };
    for (const field of AWARD_LOCALIZED_FIELDS) {
      award[field] = pick(a[field], lang);
    }
    return award;
  });
  return obj;
};

// ---------- Section (title / highlightText / subTitle) ----------

export const createAwards = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle, awardsList } = parseBody(req.body);

    const validatedData = awardsSchema.parse({
      title,
      highlightText,
      subTitle,
      awardsList,
    });

    const existing = await Awards.findOne({
      "title.en": validatedData.title.en,
      "title.ar": validatedData.title.ar,
    });

    if (existing) {
      return next(new appError("Awards section already exists", 400));
    }

    const awards = await Awards.create(validatedData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Awards created successfully",
      data: awards,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllAwards = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const status = req.query.status as string | undefined;

    const list = await Awards.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        list.length > 0 ? "Awards retrieved successfully" : "No awards found",
      data: list.map((d) => localizeAwards(d, lang, status)),
    });
  } catch (error) {
    next(error);
  }
};

export const awardsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const awards = await Awards.findById(req.params.id);

    if (!awards) {
      return next(new appError("Awards not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Awards retrieved successfully",
      data: localizeAwards(
        awards,
        req.query.lang as string | undefined,
        req.query.status as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

// Updates only the section text (title / highlightText / subTitle)
export const updateAwardsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = awardsUpdateSchema.parse({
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

    const updated = await Awards.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Awards not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Awards updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAwardsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const awards = await Awards.findByIdAndDelete(req.params.id);

    if (!awards) {
      return next(new appError("Awards not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Awards deleted successfully",
      data: awards,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- Single award ----------

// POST /:id/awards  (fields: yr, title, subTitle, status?)
export const addAward = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { yr, title, subTitle, status } = parseBody(req.body);

    const validatedData = addAwardSchema.parse({ yr, title, subTitle, status });

    const updated = await Awards.findByIdAndUpdate(
      req.params.id,
      { $push: { awardsList: validatedData } },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Awards not found", 404));
    }

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Award added successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /:id/awards/:awardId  (any of the award fields)
export const updateAward = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, awardId } = req.params;

    const { yr, title, subTitle, status } = parseBody(req.body);

    const validatedData = updateAwardSchema.parse({
      yr,
      title,
      subTitle,
      status,
    });

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, unknown> = {};
    for (const field of AWARD_LOCALIZED_FIELDS) {
      const value = validatedData[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`awardsList.$.${field}.${lang}`] = value[lang];
        }
      });
    }
    if (validatedData.status) {
      $set["awardsList.$.status"] = validatedData.status;
    }

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Awards.findOneAndUpdate(
      { _id: id, "awardsList._id": awardId },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Award not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Award updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /:id/awards/:awardId
export const deleteAward = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, awardId } = req.params;

    const existing = await Awards.findOne({
      _id: id,
      "awardsList._id": awardId,
    });
    if (!existing) {
      return next(new appError("Award not found", 404));
    }

    const updated = await Awards.findByIdAndUpdate(
      id,
      { $pull: { awardsList: { _id: awardId } } },
      { new: true },
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Award deleted successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
