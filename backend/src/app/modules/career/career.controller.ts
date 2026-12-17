/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";

import { cloudinary } from "../../config/cloudinary";
import { appError } from "../../errors/appError";
import { CareerList } from "./career.model";
import {
  careerListSchema,
  careerSchema,
  updateCareerListSchema,
  updateCareerSchema,
} from "./career.validation";

type Lang = "en" | "ar";
const FIELDS = ["title", "highlightText", "subTitle"] as const;
const CAREER_FIELDS = [
  "category",
  "jobTitle",
  "shortDesc",
  "location",
  "jobType",
  "experience",
  "salaryRange",
  "openings",
  "role",
  "responsibilities",
  "requirements",
] as const;

/* ------------------------------- Images -------------------------------- */

const getPublicIdFromUrl = (url: string): string | null => {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
  return match ? match[1] : null;
};

const deleteImage = async (url?: string) => {
  const publicId = url && getPublicIdFromUrl(url);
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch (err) {
    console.error("Cloudinary image deletion failed:", err);
  }
};

/* ------------------------------- Helpers ------------------------------- */

// form-data may send nested values as JSON strings
const parseJson = (value: unknown, field: string) => {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    throw new appError(`${field} must be valid JSON`, 400);
  }
};

const parseFields = (
  body: Record<string, unknown>,
  fields: readonly string[],
) =>
  Object.fromEntries(
    fields.map((field) => [field, parseJson(body[field], field)]),
  );

const parseCareerBody = (req: Request) => {
  const body = req.body ?? {};
  return {
    ...parseFields(body, [...CAREER_FIELDS, "Skills", "whatWeOffer"]),
    status: body.status,
    img: req.file?.path ?? body.img,
  };
};

const assertIds = (...ids: unknown[]) => {
  if (!ids.every((id) => isValidObjectId(id))) {
    throw new appError("Invalid id", 400);
  }
};

// { title: { ar } } -> { "title.ar": ... } so the other language is kept
const toDotSet = (
  data: Record<string, any>,
  fields: readonly string[],
  prefix = "",
) => {
  const $set: Record<string, unknown> = {};
  for (const field of fields) {
    for (const [lang, value] of Object.entries(data[field] ?? {})) {
      if (value !== undefined) $set[`${prefix}${field}.${lang}`] = value;
    }
  }
  return $set;
};

// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

const localizeCareer = (career: any, lang: Lang) => {
  const result = { ...career };
  for (const field of CAREER_FIELDS) {
    result[field] = pick(career[field], lang);
  }
  for (const key of ["Skills", "whatWeOffer"]) {
    result[key] = (career[key] ?? []).map((item: any) => ({
      lable: pick(item.lable, lang),
    }));
  }
  return result;
};

// applies ?careerStatus=active and ?lang=en|ar
const format = (doc: any, query: Request["query"]) => {
  const obj = doc.toJSON();
  const { careerStatus, lang } = query;

  if (careerStatus === "active" || careerStatus === "inactive") {
    obj.careerList = obj.careerList.filter(
      (c: any) => c.status === careerStatus,
    );
  }

  if (lang === "en" || lang === "ar") {
    for (const field of FIELDS) {
      obj[field] = pick(obj[field], lang);
    }
    obj.careerList = obj.careerList.map((c: any) => localizeCareer(c, lang));
  }
  return obj;
};

const findDuplicate = (titleEn: string, excludeId?: string) =>
  CareerList.exists({
    "title.en": titleEn,
    ...(excludeId && { _id: { $ne: excludeId } }),
  });

const findCareer = async (id: unknown, careerId: unknown) => {
  assertIds(id, careerId);
  const doc = await CareerList.findOne({ _id: id, "careerList._id": careerId });
  const career = (doc?.careerList as any[] | undefined)?.find(
    (c) => String(c._id) === careerId,
  );
  if (!doc || !career) throw new appError("Career not found", 404);
  return { doc, career };
};

const send = (res: Response, code: number, message: string, data: unknown) =>
  res.status(code).json({ success: true, statusCode: code, message, data });

/* ------------------------------- Section ------------------------------- */

export const createCareerList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = careerListSchema.parse(
      parseFields(req.body ?? {}, FIELDS),
    );

    if (await findDuplicate(validated.title.en)) {
      throw new appError("Section already exists", 400);
    }

    const created = await CareerList.create(validated);
    send(res, 201, "Career section created successfully", created);
  } catch (error) {
    next(error);
  }
};

export const getAllCareerList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = await CareerList.find().sort({ createdAt: -1 });
    send(
      res,
      200,
      data.length > 0 ? "Career list retrieved successfully" : "No data found",
      data.map((d) => format(d, req.query)),
    );
  } catch (error) {
    next(error);
  }
};

export const getCareerListById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    assertIds(req.params.id);
    const doc = await CareerList.findById(req.params.id);
    if (!doc) throw new appError("Not found", 404);

    send(
      res,
      200,
      "Career list retrieved successfully",
      format(doc, req.query),
    );
  } catch (error) {
    next(error);
  }
};

export const updateCareerList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = String(req.params.id);
    assertIds(id);

    const validated = updateCareerListSchema.parse(
      parseFields(req.body ?? {}, FIELDS),
    );
    const $set = toDotSet(validated, FIELDS);

    if (Object.keys($set).length === 0) {
      throw new appError("No data provided to update", 400);
    }
    if (validated.title?.en && (await findDuplicate(validated.title.en, id))) {
      throw new appError("Section already exists", 400);
    }

    const updated = await CareerList.findByIdAndUpdate(
      id,
      { $set },
      { new: true, runValidators: true },
    );
    if (!updated) throw new appError("Not found", 404);

    send(res, 200, "Career section updated successfully", updated);
  } catch (error) {
    next(error);
  }
};

export const deleteCareerList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    assertIds(req.params.id);
    const doc = await CareerList.findByIdAndDelete(req.params.id);
    if (!doc) throw new appError("Not found", 404);

    await Promise.all(doc.careerList.map((c) => deleteImage(c.img)));
    send(res, 200, "Career section deleted successfully", doc);
  } catch (error) {
    next(error);
  }
};

/* --------------------------------- Job --------------------------------- */

export const addCareer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    assertIds(req.params.id);
    const validated = careerSchema.parse(parseCareerBody(req));

    const updated = await CareerList.findByIdAndUpdate(
      req.params.id,
      { $push: { careerList: validated } },
      { new: true, runValidators: true },
    );
    if (!updated) throw new appError("Not found", 404);

    send(res, 201, "Career added successfully", updated);
  } catch (error) {
    await deleteImage(req.file?.path);
    next(error);
  }
};

export const getCareer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, careerId } = req.params;
    const { doc } = await findCareer(id, careerId);
    const career = format(doc, { lang: req.query.lang }).careerList.find(
      (c: any) => String(c._id) === careerId,
    );

    send(res, 200, "Career retrieved successfully", career);
  } catch (error) {
    next(error);
  }
};

export const updateCareer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, careerId } = req.params;
    const { career } = await findCareer(id, careerId);
    const validated = updateCareerSchema.parse(parseCareerBody(req));

    const prefix = "careerList.$.";
    const $set = toDotSet(validated, CAREER_FIELDS, prefix);
    for (const key of ["Skills", "whatWeOffer", "img", "status"] as const) {
      if (validated[key] !== undefined) $set[prefix + key] = validated[key];
    }

    if (Object.keys($set).length === 0) {
      throw new appError("No data provided to update", 400);
    }

    const updated = await CareerList.findOneAndUpdate(
      { _id: id, "careerList._id": careerId },
      { $set },
      { new: true, runValidators: true },
    );
    if (!updated) throw new appError("Career not found", 404);

    // remove the old image only after a successful update
    if (validated.img !== undefined && validated.img !== career.img) {
      await deleteImage(career.img);
    }

    send(res, 200, "Career updated successfully", updated);
  } catch (error) {
    await deleteImage(req.file?.path);
    next(error);
  }
};

export const deleteCareer = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, careerId } = req.params;
    const { career } = await findCareer(id, careerId);

    const updated = await CareerList.findByIdAndUpdate(
      id,
      { $pull: { careerList: { _id: careerId } } },
      { new: true },
    );
    await deleteImage(career.img);

    send(res, 200, "Career deleted successfully", updated);
  } catch (error) {
    next(error);
  }
};
