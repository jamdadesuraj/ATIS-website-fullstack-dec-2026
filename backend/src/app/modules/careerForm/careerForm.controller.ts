/* eslint-disable @typescript-eslint/no-unused-vars */
import { randomUUID } from "crypto";
import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";

import { cloudinary } from "../../config/cloudinary";
import { appError } from "../../errors/appError";
import { CareerList } from "../career/career.model";
import { CareerApplication } from "./careerForm.model";
import { applicationSchema } from "./careerForm.validation";

const saveResume = (file: Express.Multer.File) => {
  const ext = file.originalname.split(".").pop()?.toLowerCase();

  return new Promise<{ url: string; publicId: string }>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          resource_type: "raw",
          public_id: `resumes/${randomUUID()}.${ext}`,
        },
        (error, result) => {
          if (error || !result) return reject(error);
          resolve({ url: result.secure_url, publicId: result.public_id });
        },
      )
      .end(file.buffer);
  });
};

const removeResume = (publicId: string) =>
  cloudinary.uploader.destroy(publicId, { resource_type: "raw" });

// job titles live inside CareerList.careerList (a different model)
const getJobs = async (ids: string[]) => {
  const sections = await CareerList.find({ "careerList._id": { $in: ids } });
  return new Map<string, any>(
    sections
      .flatMap((s) => s.careerList as any[])
      .map((job) => [String(job._id), job]),
  );
};

// jobTitle: "<id>"  ->  jobTitle: { _id, title: { en, ar } }
const withJobTitles = async (docs: any[]) => {
  const jobs = await getJobs(docs.map((d) => String(d.jobTitle)));
  return docs.map((doc) => {
    const id = String(doc.jobTitle);
    return {
      ...doc.toJSON(),
      jobTitle: { _id: id, title: jobs.get(id)?.jobTitle ?? null },
    };
  });
};

const send = (res: Response, code: number, message: string, data: unknown) =>
  res.status(code).json({ success: true, statusCode: code, message, data });

export const createApplication = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let publicId: string | undefined;
  try {
    const { agree: _agree, ...data } = applicationSchema.parse(req.body ?? {});
    if (!req.file) throw new appError("Resume is required", 400);

    const job = (await getJobs([data.jobTitle])).get(data.jobTitle);
    if (!job || job.status !== "active") {
      throw new appError("This job is not open for applications", 404);
    }

    const applied = await CareerApplication.exists({
      jobTitle: data.jobTitle,
      emailAddress: data.emailAddress,
      isDeleted: { $ne: true },
    });
    if (applied) throw new appError("You have already applied", 400);

    const resume = await saveResume(req.file);
    publicId = resume.publicId;

    const created = await CareerApplication.create({
      ...data,
      resume: resume.url,
    });

    // don't echo personal data back to a public form
    send(res, 201, "Application submitted successfully", { _id: created._id });
  } catch (error) {
    if (publicId) await removeResume(publicId).catch(() => undefined);
    next(error);
  }
};

export const getAllApplications = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { jobTitle } = req.query;
    if (jobTitle && !isValidObjectId(jobTitle)) {
      throw new appError("Invalid job id", 400);
    }

    const docs = await CareerApplication.find({
      isDeleted: { $ne: true },
      ...(jobTitle && { jobTitle: String(jobTitle) }),
    }).sort({ createdAt: -1 });

    send(res, 200, "Applications retrieved", await withJobTitles(docs));
  } catch (error) {
    next(error);
  }
};

export const getApplicationById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) throw new appError("Invalid id", 400);

    const doc = await CareerApplication.findOne({
      _id: id,
      isDeleted: { $ne: true },
    });
    if (!doc) throw new appError("Not found", 404);

    send(res, 200, "Application retrieved", (await withJobTitles([doc]))[0]);
  } catch (error) {
    next(error);
  }
};

export const deleteApplication = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) throw new appError("Invalid id", 400);

    const doc = await CareerApplication.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } },
      { new: true },
    );
    if (!doc) throw new appError("Not found", 404);

    send(res, 200, "Application deleted", { _id: doc._id });
  } catch (error) {
    next(error);
  }
};
