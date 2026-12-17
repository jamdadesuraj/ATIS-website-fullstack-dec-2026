/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";

import { appError } from "../../errors/appError";
import { cleanHtml } from "../../utils/sanitize.helpers";
import {
  deleteCloudinaryImages,
  parseJson,
} from "../../utils/cloudinary.helpers";
import {
  createSectionSchema,
  serviceSchema,
  updateSectionSchema,
  updateServiceSchema,
} from "./services.validation";
import { Services } from "./services.model";
import { ILocalizedText, IStrategy } from "./services.interface";

type Lang = "en" | "ar";

const SECTION_FIELDS = ["title", "highlightText", "subTitle"] as const;

const LOCALIZED_FIELDS = [
  "serviceName",
  "subTitle",
  "shortDesc",
  "desc",
  "StrategyTitle",
  "StrategySubTitle",
] as const;

const isLang = (v: unknown): v is Lang => v === "en" || v === "ar";

// uploaded files with upload.fields([{ name: "img" }, { name: "strategyImages" }])
const getUploads = (req: Request) => {
  const files = (req.files ?? {}) as Record<string, Express.Multer.File[]>;
  const img = files.img?.[0]?.path;
  const strategyImages = (files.strategyImages ?? []).map((f) => f.path);

  return {
    img,
    strategyImages,
    all: img ? [img, ...strategyImages] : strategyImages,
  };
};

// text fields come from bracket notation; arrays come as JSON strings in form-data
const readServiceBody = (body: Record<string, any>) => ({
  ...Object.fromEntries(LOCALIZED_FIELDS.map((f) => [f, body[f]])),
  includes: parseJson(body.includes, "includes"),
  Strategy: parseJson(body.Strategy, "Strategy"),
  isDeleted: body.isDeleted,
});

// Items with "img" keep that image; items without it take the next uploaded file
const attachStrategyImages = (
  items: { title: ILocalizedText; img?: string }[],
  uploaded: string[],
  existing: string[],
): IStrategy[] => {
  const queue = [...uploaded];

  const result = items.map((item) => {
    if (item.img) {
      if (!existing.includes(item.img)) {
        throw new appError(`Unknown strategy image: ${item.img}`, 400);
      }
      return { title: item.title, img: item.img };
    }

    const img = queue.shift();
    if (!img) {
      throw new appError("Each new strategy item needs an image", 400);
    }
    return { title: item.title, img };
  });

  if (queue.length > 0) {
    throw new appError("Too many strategy images uploaded", 400);
  }

  return result;
};

const pick = (value: any, lang: Lang) => value?.[lang] || value?.en || "";

// plain service object -> plain strings for the chosen language
const localizeServiceObj = (obj: any, lang?: string) => {
  if (!isLang(lang)) return obj;

  for (const field of LOCALIZED_FIELDS) {
    if (obj[field]) obj[field] = pick(obj[field], lang);
  }
  obj.includes = (obj.includes ?? []).map((item: any) => ({
    label: pick(item.label, lang),
  }));
  obj.Strategy = (obj.Strategy ?? []).map((item: any) => ({
    title: pick(item.title, lang),
    img: item.img,
  }));
  return obj;
};

// ?lang=en|ar -> plain strings instead of { en, ar }
const localizeSection = (doc: any, lang?: string) => {
  const obj = doc.toJSON();
  obj.service = (obj.service ?? [])
    .filter((s: any) => !s.isDeleted)
    .map((s: any) => localizeServiceObj(s, lang));

  if (isLang(lang)) {
    for (const field of SECTION_FIELDS) {
      if (obj[field]) obj[field] = pick(obj[field], lang);
    }
  }
  return obj;
};

const findSection = async () => {
  const section = await Services.findOne({ isDeleted: { $ne: true } });
  if (!section) {
    throw new appError("Services section not found. Create it first", 404);
  }
  return section;
};

const findItem = (section: any, serviceId: string) => {
  if (!mongoose.isValidObjectId(serviceId)) {
    throw new appError("Invalid service id", 400);
  }
  const item = section.service.find(
    (s: any) => String(s._id) === serviceId && !s.isDeleted,
  );
  if (!item) throw new appError("Service not found", 404);
  return item;
};

/* =====================  SECTION  ===================== */

export const createSection = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = createSectionSchema.parse(req.body);

    const exists = await Services.exists({ isDeleted: { $ne: true } });
    if (exists) {
      throw new appError("Services section already exists", 400);
    }

    const created = await Services.create({ ...validated, service: [] });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Services section created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getServices = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const section = await Services.findOne({ isDeleted: { $ne: true } });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: section
        ? "Services retrieved successfully"
        : "No services found",
      data: section
        ? localizeSection(section, req.query.lang as string | undefined)
        : null,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSection = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = updateSectionSchema.parse(req.body);
    const section = await findSection();

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const changes: Record<string, unknown> = {};
    for (const field of SECTION_FIELDS) {
      const value = validated[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        const text = value[lang];
        if (text !== undefined) changes[`${field}.${lang}`] = text;
      });
    }
    if (validated.isDeleted !== undefined) {
      changes.isDeleted = validated.isDeleted;
    }

    if (Object.keys(changes).length === 0) {
      throw new appError("No data provided to update", 400);
    }

    Object.entries(changes).forEach(([path, value]) => {
      section.set(path, value);
    });
    const updated = await section.save();

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Services section updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/* =====================  SERVICE ITEMS  ===================== */

export const createService = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const uploads = getUploads(req);
  let saved = false;

  try {
    if (!uploads.img) {
      throw new appError("Main image is required", 400);
    }

    const validated = serviceSchema.parse({
      ...readServiceBody(req.body),
      img: uploads.img,
    });

    const Strategy = attachStrategyImages(
      validated.Strategy,
      uploads.strategyImages,
      [],
    );

    const section = await findSection();

    const duplicate = section.service.some(
      (s) => !s.isDeleted && s.serviceName.en === validated.serviceName.en,
    );
    if (duplicate) {
      throw new appError("Service already exists", 400);
    }

    if (validated.desc) {
      validated.desc = {
        en: cleanHtml(validated.desc.en),
        ar: cleanHtml(validated.desc.ar),
      };
    }

    section.service.push({ ...validated, Strategy } as any);
    const updated = await section.save();
    saved = true;

    const created = updated.service[updated.service.length - 1];

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Service created successfully",
      data: created,
    });
  } catch (error) {
    // don't orphan uploads
    if (!saved) await deleteCloudinaryImages(uploads.all);
    next(error);
  }
};

export const getServiceById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const section = await findSection();
    const item = findItem(section, req.params.serviceId as string);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Service retrieved successfully",
      data: localizeServiceObj(
        item.toJSON(),
        req.query.lang as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

export const updateService = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const uploads = getUploads(req);
  let saved = false;

  try {
    const section = await findSection();
    const item = findItem(section, req.params.serviceId as string);

    const validated = updateServiceSchema.parse(readServiceBody(req.body));

    const oldStrategyImages: string[] = item.Strategy.map((s: any) => s.img);
    const oldImages = [item.img, ...oldStrategyImages];

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const changes: Record<string, unknown> = {};
    for (const field of LOCALIZED_FIELDS) {
      const value = validated[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        const text = value[lang];
        if (text === undefined) return;
        changes[`${field}.${lang}`] = field === "desc" ? cleanHtml(text) : text;
      });
    }

    if (validated.includes) changes.includes = validated.includes;
    if (validated.isDeleted !== undefined) {
      changes.isDeleted = validated.isDeleted;
    }
    if (uploads.img) changes.img = uploads.img;

    if (validated.Strategy) {
      changes.Strategy = attachStrategyImages(
        validated.Strategy,
        uploads.strategyImages,
        oldStrategyImages,
      );
    } else if (uploads.strategyImages.length > 0) {
      throw new appError("Send Strategy along with strategyImages", 400);
    }

    if (Object.keys(changes).length === 0) {
      throw new appError("No data provided to update", 400);
    }

    Object.entries(changes).forEach(([path, value]) => {
      item.set(path, value);
    });

    await section.save(); // runs all schema validators
    saved = true;

    // Delete replaced images only after a successful DB update
    const inUse = [item.img, ...item.Strategy.map((s: any) => s.img)];
    await deleteCloudinaryImages(oldImages.filter((u) => !inUse.includes(u)));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Service updated successfully",
      data: item,
    });
  } catch (error) {
    // don't orphan new uploads
    if (!saved) await deleteCloudinaryImages(uploads.all);
    next(error);
  }
};

export const deleteService = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const section = await findSection();
    const item = findItem(section, req.params.serviceId as string);

    const removed = item.toJSON();
    const images: string[] = [
      item.img,
      ...item.Strategy.map((s: any) => s.img),
    ];

    (section.service as any).pull(item._id);
    await section.save();

    await deleteCloudinaryImages(images);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Service deleted successfully",
      data: removed,
    });
  } catch (error) {
    next(error);
  }
};
