/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { Team } from "./ourTeam.model";
import { appError } from "../../errors/appError";
import {
  teamSchema,
  teamUpdateSchema,
  addMemberSchema,
  updateMemberSchema,
} from "./ourTeam.validation";
import { ITeamList } from "./ourTeam.interface";
import { cloudinary } from "../../config/cloudinary";

type Lang = "en" | "ar";

// Section fields that are { en, ar } objects
const LOCALIZED_FIELDS = [
  "badge",
  "title",
  "highlightText",
  "subTitle",
] as const;

// Member fields that are { en, ar } objects
const MEMBER_LOCALIZED_FIELDS = ["designation", "name"] as const;

// Fields that may arrive as JSON strings in multipart/form-data
const JSON_FIELDS = [...LOCALIZED_FIELDS, ...MEMBER_LOCALIZED_FIELDS] as const;

// Subdocument = ITeamList + its own _id
type MemberDoc = ITeamList & { _id: unknown };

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
// ?status=active|inactive -> only return members with that status
const localizeTeam = (doc: any, lang?: string, status?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;

  if (status === "active" || status === "inactive") {
    obj.ledershipList = (obj.ledershipList ?? []).filter(
      (m: ITeamList) => (m.status ?? "active") === status,
    );
  }

  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    obj[field] = pick(obj[field], lang);
  }
  obj.ledershipList = (obj.ledershipList ?? []).map((m: any) => {
    const member = { ...m };
    for (const field of MEMBER_LOCALIZED_FIELDS) {
      member[field] = pick(m[field], lang);
    }
    return member;
  });
  return obj;
};

// ---------- Section (badge / title / highlightText / subTitle) ----------

export const createTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { badge, title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = teamSchema.parse({
      badge,
      title,
      highlightText,
      subTitle,
    });

    const existing = await Team.findOne({
      "title.en": validatedData.title.en,
      "title.ar": validatedData.title.ar,
    });

    if (existing) {
      return next(new appError("Team section already exists", 400));
    }

    const team = await Team.create(validatedData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Team created successfully",
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const status = req.query.status as string | undefined;

    const list = await Team.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        list.length > 0 ? "Team retrieved successfully" : "No team found",
      data: list.map((d) => localizeTeam(d, lang, status)),
    });
  } catch (error) {
    next(error);
  }
};

export const teamById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return next(new appError("Team not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Team retrieved successfully",
      data: localizeTeam(
        team,
        req.query.lang as string | undefined,
        req.query.status as string | undefined,
      ),
    });
  } catch (error) {
    next(error);
  }
};

// Updates only the section text (badge / title / highlightText / subTitle)
export const updateTeamById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { badge, title, highlightText, subTitle } = parseBody(req.body);

    const validatedData = teamUpdateSchema.parse({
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

    const updated = await Team.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Team not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Team updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTeamById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);

    if (!team) {
      return next(new appError("Team not found", 404));
    }

    // remove every member image of this section from Cloudinary
    await Promise.all(
      (team.ledershipList ?? []).map((member) =>
        deleteCloudinaryMedia(member.img),
      ),
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Team deleted successfully",
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- Single member ----------

// POST /:id/members  (fields: name, designation, shortDesc, status?, img?)
export const addMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { designation, name, status } = parseBody(req.body);

    const validatedData = addMemberSchema.parse({
      designation,
      name,
      status,
      img: getUploadedImg(req),
    });

    const updated = await Team.findByIdAndUpdate(
      req.params.id,
      { $push: { ledershipList: validatedData } },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await cleanupUpload(req);
      return next(new appError("Team not found", 404));
    }

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Member added successfully",
      data: updated,
    });
  } catch (error) {
    await cleanupUpload(req);
    next(error);
  }
};

// PATCH /:id/members/:memberId  (any of the member fields, optional new img)
export const updateMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, memberId } = req.params;

    const existing = await Team.findOne({
      _id: id,
      "ledershipList._id": memberId,
    });
    if (!existing) {
      await cleanupUpload(req);
      return next(new appError("Member not found", 404));
    }

    const oldImg = (existing.ledershipList as MemberDoc[]).find(
      (m) => String(m._id) === memberId,
    )?.img;

    const newImg = getUploadedImg(req);
    const { designation, name, status } = parseBody(req.body);

    const validatedData = updateMemberSchema.parse({
      designation,
      name,
      status,
      img: newImg,
    });

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, unknown> = {};
    for (const field of MEMBER_LOCALIZED_FIELDS) {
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

    const updated = await Team.findOneAndUpdate(
      { _id: id, "ledershipList._id": memberId },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await cleanupUpload(req);
      return next(new appError("Member not found", 404));
    }

    // Delete the old image only after a successful DB update
    if (newImg && oldImg) await deleteCloudinaryMedia(oldImg);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Member updated successfully",
      data: updated,
    });
  } catch (error) {
    await cleanupUpload(req);
    next(error);
  }
};

// DELETE /:id/members/:memberId
export const deleteMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id, memberId } = req.params;

    const existing = await Team.findOne({
      _id: id,
      "ledershipList._id": memberId,
    });
    if (!existing) {
      return next(new appError("Member not found", 404));
    }

    const img = (existing.ledershipList as MemberDoc[]).find(
      (m) => String(m._id) === memberId,
    )?.img;

    const updated = await Team.findByIdAndUpdate(
      id,
      { $pull: { ledershipList: { _id: memberId } } },
      { new: true },
    );

    await deleteCloudinaryMedia(img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Member deleted successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
