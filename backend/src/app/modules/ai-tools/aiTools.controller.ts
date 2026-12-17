/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { AiTools } from "./aiTools.model";
import { appError } from "../../errors/appError";
import {
  aiToolsSchema,
  aiToolsUpdateSchema,
  addToolsSchema,
  updateToolSchema,
} from "./aiTools.validation";
import { cloudinary } from "../../config/cloudinary";

type Lang = "en" | "ar";

// These fields are { en, ar } objects
const LOCALIZED_FIELDS = ["title", "highlightText", "subTitle"] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, "toolStatuses"] as const;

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

// upload.array("logos") -> req.files is an array, upload.single("logo") -> req.file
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
// ?toolStatus=active|inactive -> only return tools with that status
const localizeAiTools = (doc: any, lang?: string, toolStatus?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;

  if (toolStatus === "active" || toolStatus === "inactive") {
    obj.aiToolList = (obj.aiToolList ?? []).filter(
      (t: any) => (t.status ?? "active") === toolStatus,
    );
  }

  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    obj[field] = obj[field]?.[lang as Lang] ?? obj[field]?.en ?? "";
  }
  return obj;
};

// ---------- Section (title / subtitle / logos) ----------

export const createAiTools = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle, toolStatuses } = parseBody(
      req.body,
    );

    const validatedData = aiToolsSchema.parse({
      title,
      highlightText,
      subTitle,
      toolStatuses,
    });

    const existing = await AiTools.findOne({
      "title.en": validatedData.title.en,
      "title.ar": validatedData.title.ar,
    });

    if (existing) {
      await deleteUploadedFiles(req);
      return next(new appError("AI Tools section already exists", 400));
    }

    // logo files map to statuses by index
    const aiToolList = getUploadedFiles(req).map((file, i) => ({
      logo: file.path,
      status: validatedData.toolStatuses?.[i] ?? "active",
    }));

    const aiTools = await AiTools.create({
      title: validatedData.title,
      highlightText: validatedData.highlightText,
      subTitle: validatedData.subTitle,
      aiToolList,
    });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "AI Tools created successfully",
      data: aiTools,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

export const getAllAiTools = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const toolStatus = req.query.toolStatus as string | undefined;

    const list = await AiTools.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        list.length > 0
          ? "AI Tools retrieved successfully"
          : "No AI Tools found",
      data: list.map((d) => localizeAiTools(d, lang, toolStatus)),
    });
  } catch (error) {
    next(error);
  }
};

export const aiToolsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const aiTools = await AiTools.findById(req.params.id);

    if (!aiTools) {
      return next(new appError("AI Tools not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "AI Tools retrieved successfully",
      data: localizeAiTools(
        aiTools,
        req.query.lang as string | undefined,
        req.query.toolStatus as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

// Updates only the text (title / highlightText / subTitle)
export const updateAiToolsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = aiToolsUpdateSchema.parse({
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

    const updated = await AiTools.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("AI Tools not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "AI Tools updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAiToolsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const aiTools = await AiTools.findByIdAndDelete(req.params.id);

    if (!aiTools) {
      return next(new appError("AI Tools not found", 404));
    }

    // remove every logo of this section from Cloudinary
    await Promise.all(
      (aiTools.aiToolList ?? []).map((tool) =>
        deleteCloudinaryMedia(tool.logo),
      ),
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "AI Tools deleted successfully",
      data: aiTools,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- Single tool (logo card) ----------

// POST /:id/tools  (field: logos, up to 12 files)
export const addAiTools = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const files = getUploadedFiles(req);

    if (files.length === 0) {
      return next(new appError("At least one logo is required", 400));
    }

    const { toolStatuses } = addToolsSchema.parse(parseBody(req.body));

    const newTools = files.map((file, i) => ({
      logo: file.path,
      status: toolStatuses?.[i] ?? "active",
    }));

    const updated = await AiTools.findByIdAndUpdate(
      req.params.id,
      { $push: { aiToolList: { $each: newTools } } },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFiles(req);
      return next(new appError("AI Tools not found", 404));
    }

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Tools added successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

// PATCH /:id/tools/:toolId  (optional new logo in field "logo", optional status)
export const updateAiTool = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, toolId } = req.params;

    const existing = await AiTools.findOne({
      _id: id,
      "aiToolList._id": toolId,
    });
    if (!existing) {
      await deleteUploadedFiles(req);
      return next(new appError("Tool not found", 404));
    }

    const oldLogo = (existing.aiToolList as any[]).find(
      (t) => String(t._id) === toolId,
    )?.logo;

    const newLogo = req.file?.path;

    const validatedData = updateToolSchema.parse({
      status: req.body.status,
      ...(newLogo && { logo: newLogo }),
    });

    const $set: Record<string, unknown> = {};
    if (validatedData.logo) $set["aiToolList.$.logo"] = validatedData.logo;
    if (validatedData.status)
      $set["aiToolList.$.status"] = validatedData.status;

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await AiTools.findOneAndUpdate(
      { _id: id, "aiToolList._id": toolId },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFiles(req);
      return next(new appError("Tool not found", 404));
    }

    // Delete old logo only after a successful DB update
    if (newLogo && oldLogo) await deleteCloudinaryMedia(oldLogo);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Tool updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

// DELETE /:id/tools/:toolId
export const deleteAiTool = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, toolId } = req.params;

    const existing = await AiTools.findOne({
      _id: id,
      "aiToolList._id": toolId,
    });
    if (!existing) {
      return next(new appError("Tool not found", 404));
    }

    const logo = (existing.aiToolList as any[]).find(
      (t) => String(t._id) === toolId,
    )?.logo;

    const updated = await AiTools.findByIdAndUpdate(
      id,
      { $pull: { aiToolList: { _id: toolId } } },
      { new: true },
    );

    await deleteCloudinaryMedia(logo);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Tool deleted successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
