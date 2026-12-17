/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { Portfolio } from "./ourPotfolio.model";
import { appError } from "../../errors/appError";
import {
  portfolioSchema,
  portfolioUpdateSchema,
  portfolioItemSchema,
  portfolioItemUpdateSchema,
} from "./ourPotfolio.validation";
import { cloudinary } from "../../config/cloudinary";

type Lang = "en" | "ar";

// { en, ar } fields of the section
const SECTION_FIELDS = ["title", "highlightText", "subTitle"] as const;
// { en, ar } fields of one project card
const ITEM_FIELDS = ["category", "projectName"] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...SECTION_FIELDS, ...ITEM_FIELDS] as const;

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
const deleteUploadedFile = async (req: Request) => {
  await deleteCloudinaryMedia(req.file?.path);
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
// ?portfolioStatus=active|inactive -> only return projects with that status
const localizePortfolio = (
  doc: any,
  lang?: string,
  portfolioStatus?: string,
) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;

  if (portfolioStatus === "active" || portfolioStatus === "inactive") {
    obj.portfolioList = (obj.portfolioList ?? []).filter(
      (p: any) => (p.status ?? "active") === portfolioStatus,
    );
  }

  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of SECTION_FIELDS) {
    obj[field] = obj[field]?.[lang as Lang] ?? obj[field]?.en ?? "";
  }

  obj.portfolioList = (obj.portfolioList ?? []).map((p: any) => {
    const item = { ...p };
    for (const field of ITEM_FIELDS) {
      item[field] = p[field]?.[lang as Lang] ?? p[field]?.en ?? "";
    }
    return item;
  });

  return obj;
};

// ---------- Section (title / highlight / subtitle) ----------

export const createPortfolio = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = portfolioSchema.parse({
      title,
      highlightText,
      subTitle,
    });

    const existing = await Portfolio.findOne({
      "title.en": validatedData.title.en,
      "title.ar": validatedData.title.ar,
    });

    if (existing) {
      return next(new appError("Portfolio section already exists", 400));
    }

    const portfolio = await Portfolio.create(validatedData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Portfolio created successfully",
      data: portfolio,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllPortfolio = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const portfolioStatus = req.query.portfolioStatus as string | undefined;

    const list = await Portfolio.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        list.length > 0
          ? "Portfolio retrieved successfully"
          : "No Portfolio found",
      data: list.map((d) => localizePortfolio(d, lang, portfolioStatus)),
    });
  } catch (error) {
    next(error);
  }
};

export const portfolioById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);

    if (!portfolio) {
      return next(new appError("Portfolio not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Portfolio retrieved successfully",
      data: localizePortfolio(
        portfolio,
        req.query.lang as string | undefined,
        req.query.portfolioStatus as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

// Updates only the section text (title / highlightText / subTitle)
export const updatePortfolioById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = portfolioUpdateSchema.parse({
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

    const updated = await Portfolio.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Portfolio not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Portfolio updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deletePortfolioById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const portfolio = await Portfolio.findByIdAndDelete(req.params.id);

    if (!portfolio) {
      return next(new appError("Portfolio not found", 404));
    }

    // remove every project image of this section from Cloudinary
    await Promise.all(
      (portfolio.portfolioList ?? []).map((p) => deleteCloudinaryMedia(p.img)),
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Portfolio deleted successfully",
      data: portfolio,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- One project card ----------

// POST /:id/items  (field: img, + category / projectName / status)
export const addPortfolioItem = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.file) {
      return next(new appError("Image is required", 400));
    }

    const { category, projectName } = parseBody(req.body);

    const validatedData = portfolioItemSchema.parse({
      category,
      projectName,
      status: req.body.status,
    });

    const updated = await Portfolio.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          portfolioList: {
            img: req.file.path,
            category: validatedData.category,
            projectName: validatedData.projectName,
            status: validatedData.status ?? "active",
          },
        },
      },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFile(req);
      return next(new appError("Portfolio not found", 404));
    }

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Project added successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFile(req);
    next(error);
  }
};

// PATCH /:id/items/:itemId  (any of: img, category, projectName, status)
export const updatePortfolioItem = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, itemId } = req.params;

    const existing = await Portfolio.findOne({
      _id: id,
      "portfolioList._id": itemId,
    });
    if (!existing) {
      await deleteUploadedFile(req);
      return next(new appError("Project not found", 404));
    }

    const oldImg = (existing.portfolioList as any[]).find(
      (p) => String(p._id) === itemId,
    )?.img;

    const { category, projectName } = parseBody(req.body);
    const newImg = req.file?.path;

    const validatedData = portfolioItemUpdateSchema.parse({
      category,
      projectName,
      status: req.body.status,
      ...(newImg && { img: newImg }),
    });

    const $set: Record<string, unknown> = {};
    for (const field of ITEM_FIELDS) {
      const value = validatedData[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`portfolioList.$.${field}.${lang}`] = value[lang];
        }
      });
    }
    if (validatedData.img) $set["portfolioList.$.img"] = validatedData.img;
    if (validatedData.status) {
      $set["portfolioList.$.status"] = validatedData.status;
    }

    if (Object.keys($set).length === 0) {
      await deleteUploadedFile(req);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Portfolio.findOneAndUpdate(
      { _id: id, "portfolioList._id": itemId },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFile(req);
      return next(new appError("Project not found", 404));
    }

    // Delete old image only after a successful DB update
    if (newImg && oldImg) await deleteCloudinaryMedia(oldImg);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Project updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFile(req);
    next(error);
  }
};

// DELETE /:id/items/:itemId
export const deletePortfolioItem = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, itemId } = req.params;

    const existing = await Portfolio.findOne({
      _id: id,
      "portfolioList._id": itemId,
    });
    if (!existing) {
      return next(new appError("Project not found", 404));
    }

    const img = (existing.portfolioList as any[]).find(
      (p) => String(p._id) === itemId,
    )?.img;

    const updated = await Portfolio.findByIdAndUpdate(
      id,
      { $pull: { portfolioList: { _id: itemId } } },
      { new: true },
    );

    await deleteCloudinaryMedia(img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Project deleted successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
