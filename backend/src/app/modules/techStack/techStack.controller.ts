/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { TechStack } from "./techStack.model";
import { appError } from "../../errors/appError";
import {
  techStackSchema,
  techStackUpdateSchema,
  categorySchema,
  categoryUpdateSchema,
} from "./techStack.validation";
import { cloudinary } from "../../config/cloudinary";

type Lang = "en" | "ar";

// { en, ar } fields of the section
const SECTION_FIELDS = ["title", "highlightText", "subTitle"] as const;
// { en, ar } fields of one technology card
const CATEGORY_FIELDS = ["title", "subTitle"] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = ["title", "highlightText", "subTitle"] as const;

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

// Delete the file uploaded in this request (used on errors / early exits)
const deleteUploadedFiles = async (req: Request) => {
  const list: Express.Multer.File[] = [];
  if (Array.isArray(req.files)) list.push(...req.files);
  if (req.file) list.push(req.file);
  await Promise.all(list.map((f) => deleteCloudinaryMedia(f.path)));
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
// ?categoryStatus=active|inactive -> only return cards with that status
const localizeTechStack = (
  doc: any,
  lang?: string,
  categoryStatus?: string,
) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;

  if (categoryStatus === "active" || categoryStatus === "inactive") {
    obj.category = (obj.category ?? []).filter(
      (c: any) => (c.status ?? "active") === categoryStatus,
    );
  }

  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of SECTION_FIELDS) {
    obj[field] = obj[field]?.[lang as Lang] ?? obj[field]?.en ?? "";
  }

  obj.category = (obj.category ?? []).map((c: any) => {
    const item = { ...c };
    for (const field of CATEGORY_FIELDS) {
      item[field] = c[field]?.[lang as Lang] ?? c[field]?.en ?? "";
    }
    return item;
  });

  return obj;
};

// ---------- Section (title / highlight / subtitle) ----------

export const createTechStack = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = techStackSchema.parse({
      title,
      highlightText,
      subTitle,
    });

    const existing = await TechStack.findOne({
      "title.en": validatedData.title.en,
      "title.ar": validatedData.title.ar,
    });

    if (existing) {
      return next(new appError("Tech Stack section already exists", 400));
    }

    const techStack = await TechStack.create(validatedData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Tech Stack created successfully",
      data: techStack,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllTechStack = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const categoryStatus = req.query.categoryStatus as string | undefined;

    const list = await TechStack.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        list.length > 0
          ? "Tech Stack retrieved successfully"
          : "No Tech Stack found",
      data: list.map((d) => localizeTechStack(d, lang, categoryStatus)),
    });
  } catch (error) {
    next(error);
  }
};

export const techStackById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const techStack = await TechStack.findById(req.params.id);

    if (!techStack) {
      return next(new appError("Tech Stack not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Tech Stack retrieved successfully",
      data: localizeTechStack(
        techStack,
        req.query.lang as string | undefined,
        req.query.categoryStatus as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

// Updates only the section text (title / highlightText / subTitle)
export const updateTechStackById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = techStackUpdateSchema.parse({
      title,
      highlightText,
      subTitle,
    });

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, unknown> = {};
    for (const field of SECTION_FIELDS) {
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

    const updated = await TechStack.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Tech Stack not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Tech Stack updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTechStackById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const techStack = await TechStack.findByIdAndDelete(req.params.id);

    if (!techStack) {
      return next(new appError("Tech Stack not found", 404));
    }

    // remove every logo of this section from Cloudinary
    await Promise.all(
      (techStack.category ?? []).map((c) => deleteCloudinaryMedia(c.logo)),
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Tech Stack deleted successfully",
      data: techStack,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- One technology card ----------

// POST /:id/category  (field: logo, + title / subTitle / status)
export const addCategory = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.file) {
      return next(new appError("Logo is required", 400));
    }

    const { title, subTitle } = parseBody(req.body);

    const validatedData = categorySchema.parse({
      title,
      subTitle,
      status: req.body.status,
    });

    const updated = await TechStack.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          category: {
            logo: req.file.path,
            title: validatedData.title,
            subTitle: validatedData.subTitle,
            status: validatedData.status ?? "active",
          },
        },
      },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFiles(req);
      return next(new appError("Tech Stack not found", 404));
    }

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Technology added successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

// PATCH /:id/category/:categoryId  (any of: logo, title, subTitle, status)
export const updateCategory = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, categoryId } = req.params;

    const existing = await TechStack.findOne({
      _id: id,
      "category._id": categoryId,
    });
    if (!existing) {
      await deleteUploadedFiles(req);
      return next(new appError("Technology not found", 404));
    }

    const oldLogo = (existing.category as any[]).find(
      (c) => String(c._id) === categoryId,
    )?.logo;

    const { title, subTitle } = parseBody(req.body);
    const newLogo = req.file?.path;

    const validatedData = categoryUpdateSchema.parse({
      title,
      subTitle,
      status: req.body.status,
      ...(newLogo && { logo: newLogo }),
    });

    const $set: Record<string, unknown> = {};
    for (const field of CATEGORY_FIELDS) {
      const value = validatedData[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`category.$.${field}.${lang}`] = value[lang];
        }
      });
    }
    if (validatedData.logo) $set["category.$.logo"] = validatedData.logo;
    if (validatedData.status) $set["category.$.status"] = validatedData.status;

    if (Object.keys($set).length === 0) {
      await deleteUploadedFiles(req);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await TechStack.findOneAndUpdate(
      { _id: id, "category._id": categoryId },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFiles(req);
      return next(new appError("Technology not found", 404));
    }

    // Delete old logo only after a successful DB update
    if (newLogo && oldLogo) await deleteCloudinaryMedia(oldLogo);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Technology updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

// DELETE /:id/category/:categoryId
export const deleteCategory = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, categoryId } = req.params;

    const existing = await TechStack.findOne({
      _id: id,
      "category._id": categoryId,
    });
    if (!existing) {
      return next(new appError("Technology not found", 404));
    }

    const logo = (existing.category as any[]).find(
      (c) => String(c._id) === categoryId,
    )?.logo;

    const updated = await TechStack.findByIdAndUpdate(
      id,
      { $pull: { category: { _id: categoryId } } },
      { new: true },
    );

    await deleteCloudinaryMedia(logo);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Technology deleted successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
