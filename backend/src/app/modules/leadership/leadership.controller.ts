/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { Leadership } from "./leadership.model";
import { appError } from "../../errors/appError";
import {
  leadershipSchema,
  leadershipUpdateSchema,
  addLeaderSchema,
  updateLeaderSchema,
} from "./leadership.validation";
import { ILedershipList } from "./leadership.interface";
import { cloudinary } from "../../config/cloudinary";

type Lang = "en" | "ar";

// Section fields that are { en, ar } objects
const LOCALIZED_FIELDS = [
  "badge",
  "title",
  "highlightText",
  "subTitle",
] as const;

// Leader fields that are { en, ar } objects
const LEADER_LOCALIZED_FIELDS = ["designation", "name", "shortDesc"] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, ...LEADER_LOCALIZED_FIELDS] as const;

// Subdocument = ILedershipList + its own _id
type LeaderDoc = ILedershipList & { _id: unknown };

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

// upload.single("img") -> the Cloudinary URL of the uploaded file
const getUploadedImg = (req: Request) => req.file?.path;

// Remove the file uploaded in this request (used on errors / early exits)
const cleanupUpload = async (req: Request) => {
  await deleteCloudinaryMedia(getUploadedImg(req));
};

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
// ?status=active|inactive -> only return leaders with that status
const localizeLeadership = (doc: any, lang?: string, status?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;

  if (status === "active" || status === "inactive") {
    obj.ledershipList = (obj.ledershipList ?? []).filter(
      (l: ILedershipList) => (l.status ?? "active") === status,
    );
  }

  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    obj[field] = pick(obj[field], lang);
  }
  obj.ledershipList = (obj.ledershipList ?? []).map((l: any) => {
    const leader = { ...l };
    for (const field of LEADER_LOCALIZED_FIELDS) {
      leader[field] = pick(l[field], lang);
    }
    return leader;
  });
  return obj;
};

// ---------- Section (badge / title / highlightText / subTitle) ----------

export const createLeadership = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { badge, title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = leadershipSchema.parse({
      badge,
      title,
      highlightText,
      subTitle,
    });

    const existing = await Leadership.findOne({
      "title.en": validatedData.title.en,
      "title.ar": validatedData.title.ar,
    });

    if (existing) {
      return next(new appError("Leadership section already exists", 400));
    }

    const leadership = await Leadership.create(validatedData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Leadership created successfully",
      data: leadership,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllLeadership = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const status = req.query.status as string | undefined;

    const list = await Leadership.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        list.length > 0
          ? "Leadership retrieved successfully"
          : "No leadership found",
      data: list.map((d) => localizeLeadership(d, lang, status)),
    });
  } catch (error) {
    next(error);
  }
};

export const leadershipById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const leadership = await Leadership.findById(req.params.id);

    if (!leadership) {
      return next(new appError("Leadership not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Leadership retrieved successfully",
      data: localizeLeadership(
        leadership,
        req.query.lang as string | undefined,
        req.query.status as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

// Updates only the section text (badge / title / highlightText / subTitle)
export const updateLeadershipById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { badge, title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = leadershipUpdateSchema.parse({
      badge,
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

    const updated = await Leadership.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Leadership not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Leadership updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLeadershipById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const leadership = await Leadership.findByIdAndDelete(req.params.id);

    if (!leadership) {
      return next(new appError("Leadership not found", 404));
    }

    // remove every leader image of this section from Cloudinary
    await Promise.all(
      (leadership.ledershipList ?? []).map((leader) =>
        deleteCloudinaryMedia(leader.img),
      ),
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Leadership deleted successfully",
      data: leadership,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- Single leader ----------

// POST /:id/leaders  (fields: name, designation, shortDesc, status?, img?)
export const addLeader = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { designation, name, shortDesc, status } = parseBody(req.body);

    const validatedData = addLeaderSchema.parse({
      designation,
      name,
      shortDesc,
      status,
      img: getUploadedImg(req),
    });

    const updated = await Leadership.findByIdAndUpdate(
      req.params.id,
      { $push: { ledershipList: validatedData } },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await cleanupUpload(req);
      return next(new appError("Leadership not found", 404));
    }

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Leader added successfully",
      data: updated,
    });
  } catch (error) {
    await cleanupUpload(req);
    next(error);
  }
};

// PATCH /:id/leaders/:leaderId  (any of the leader fields, optional new img)
export const updateLeader = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, leaderId } = req.params;

    const existing = await Leadership.findOne({
      _id: id,
      "ledershipList._id": leaderId,
    });
    if (!existing) {
      await cleanupUpload(req);
      return next(new appError("Leader not found", 404));
    }

    const oldImg = (existing.ledershipList as LeaderDoc[]).find(
      (l) => String(l._id) === leaderId,
    )?.img;

    const newImg = getUploadedImg(req);
    const { designation, name, shortDesc, status } = parseBody(req.body);

    const validatedData = updateLeaderSchema.parse({
      designation,
      name,
      shortDesc,
      status,
      img: newImg,
    });

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, unknown> = {};
    for (const field of LEADER_LOCALIZED_FIELDS) {
      const value = validatedData[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`ledershipList.$.${field}.${lang}`] = value[lang];
        }
      });
    }
    if (validatedData.status) {
      $set["ledershipList.$.status"] = validatedData.status;
    }
    if (validatedData.img) $set["ledershipList.$.img"] = validatedData.img;

    if (Object.keys($set).length === 0) {
      await cleanupUpload(req);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Leadership.findOneAndUpdate(
      { _id: id, "ledershipList._id": leaderId },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await cleanupUpload(req);
      return next(new appError("Leader not found", 404));
    }

    // Delete the old image only after a successful DB update
    if (newImg && oldImg) await deleteCloudinaryMedia(oldImg);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Leader updated successfully",
      data: updated,
    });
  } catch (error) {
    await cleanupUpload(req);
    next(error);
  }
};

// DELETE /:id/leaders/:leaderId
export const deleteLeader = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, leaderId } = req.params;

    const existing = await Leadership.findOne({
      _id: id,
      "ledershipList._id": leaderId,
    });
    if (!existing) {
      return next(new appError("Leader not found", 404));
    }

    const img = (existing.ledershipList as LeaderDoc[]).find(
      (l) => String(l._id) === leaderId,
    )?.img;

    const updated = await Leadership.findByIdAndUpdate(
      id,
      { $pull: { ledershipList: { _id: leaderId } } },
      { new: true },
    );

    await deleteCloudinaryMedia(img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Leader deleted successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
