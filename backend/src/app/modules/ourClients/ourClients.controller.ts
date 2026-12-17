/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { OurClients } from "./ourClients.model";
import { appError } from "../../errors/appError";
import {
  ourClientsSchema,
  ourClientsUpdateSchema,
  addClientsSchema,
  updateClientSchema,
} from "./ourClients.validation";
import { cloudinary } from "../../config/cloudinary";

type Lang = "en" | "ar";

// These fields are { en, ar } objects
const LOCALIZED_FIELDS = ["title", "highlightText", "subTitle"] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, "clientStatuses"] as const;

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
// ?clientStatus=active|inactive -> only return logos with that status
const localizeOurClients = (doc: any, lang?: string, clientStatus?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;

  if (clientStatus === "active" || clientStatus === "inactive") {
    obj.clientList = (obj.clientList ?? []).filter(
      (c: any) => (c.status ?? "active") === clientStatus,
    );
  }

  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    obj[field] = obj[field]?.[lang as Lang] ?? obj[field]?.en ?? "";
  }
  return obj;
};

// ---------- Section (title / highlight / subtitle / logos) ----------

export const createOurClients = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle, clientStatuses } = parseBody(
      req.body,
    );

    const validatedData = ourClientsSchema.parse({
      title,
      highlightText,
      subTitle,
      clientStatuses,
    });

    const existing = await OurClients.findOne({
      "title.en": validatedData.title.en,
      "title.ar": validatedData.title.ar,
    });

    if (existing) {
      await deleteUploadedFiles(req);
      return next(new appError("Our Clients section already exists", 400));
    }

    // logo files map to statuses by index
    const clientList = getUploadedFiles(req).map((file, i) => ({
      logo: file.path,
      status: validatedData.clientStatuses?.[i] ?? "active",
    }));

    const ourClients = await OurClients.create({
      title: validatedData.title,
      highlightText: validatedData.highlightText,
      subTitle: validatedData.subTitle,
      clientList,
    });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Our Clients created successfully",
      data: ourClients,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

export const getAllOurClients = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const clientStatus = req.query.clientStatus as string | undefined;

    const list = await OurClients.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        list.length > 0
          ? "Our Clients retrieved successfully"
          : "No Our Clients found",
      data: list.map((d) => localizeOurClients(d, lang, clientStatus)),
    });
  } catch (error) {
    next(error);
  }
};

export const ourClientsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const ourClients = await OurClients.findById(req.params.id);

    if (!ourClients) {
      return next(new appError("Our Clients not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Our Clients retrieved successfully",
      data: localizeOurClients(
        ourClients,
        req.query.lang as string | undefined,
        req.query.clientStatus as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

// Updates only the text (title / highlightText / subTitle)
export const updateOurClientsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = ourClientsUpdateSchema.parse({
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

    const updated = await OurClients.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Our Clients not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Our Clients updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteOurClientsById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const ourClients = await OurClients.findByIdAndDelete(req.params.id);

    if (!ourClients) {
      return next(new appError("Our Clients not found", 404));
    }

    // remove every logo of this section from Cloudinary
    await Promise.all(
      (ourClients.clientList ?? []).map((c) => deleteCloudinaryMedia(c.logo)),
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Our Clients deleted successfully",
      data: ourClients,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- Single client logo ----------

// POST /:id/clients  (field: logos, up to 12 files)
export const addClients = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const files = getUploadedFiles(req);

    if (files.length === 0) {
      return next(new appError("At least one logo is required", 400));
    }

    const { clientStatuses } = addClientsSchema.parse(parseBody(req.body));

    const newClients = files.map((file, i) => ({
      logo: file.path,
      status: clientStatuses?.[i] ?? "active",
    }));

    const updated = await OurClients.findByIdAndUpdate(
      req.params.id,
      { $push: { clientList: { $each: newClients } } },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFiles(req);
      return next(new appError("Our Clients not found", 404));
    }

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Clients added successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

// PATCH /:id/clients/:clientId  (optional new logo in field "logo", optional status)
export const updateClient = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, clientId } = req.params;

    const existing = await OurClients.findOne({
      _id: id,
      "clientList._id": clientId,
    });
    if (!existing) {
      await deleteUploadedFiles(req);
      return next(new appError("Client not found", 404));
    }

    const oldLogo = (existing.clientList as any[]).find(
      (c) => String(c._id) === clientId,
    )?.logo;

    const newLogo = req.file?.path;

    const validatedData = updateClientSchema.parse({
      status: req.body.status,
      ...(newLogo && { logo: newLogo }),
    });

    const $set: Record<string, unknown> = {};
    if (validatedData.logo) $set["clientList.$.logo"] = validatedData.logo;
    if (validatedData.status) {
      $set["clientList.$.status"] = validatedData.status;
    }

    if (Object.keys($set).length === 0) {
      await deleteUploadedFiles(req);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await OurClients.findOneAndUpdate(
      { _id: id, "clientList._id": clientId },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteUploadedFiles(req);
      return next(new appError("Client not found", 404));
    }

    // Delete old logo only after a successful DB update
    if (newLogo && oldLogo) await deleteCloudinaryMedia(oldLogo);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Client updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteUploadedFiles(req);
    next(error);
  }
};

// DELETE /:id/clients/:clientId
export const deleteClient = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, clientId } = req.params;

    const existing = await OurClients.findOne({
      _id: id,
      "clientList._id": clientId,
    });
    if (!existing) {
      return next(new appError("Client not found", 404));
    }

    const logo = (existing.clientList as any[]).find(
      (c) => String(c._id) === clientId,
    )?.logo;

    const updated = await OurClients.findByIdAndUpdate(
      id,
      { $pull: { clientList: { _id: clientId } } },
      { new: true },
    );

    await deleteCloudinaryMedia(logo);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Client deleted successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
