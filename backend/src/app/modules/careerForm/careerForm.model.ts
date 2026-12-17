import mongoose, { Schema } from "mongoose";
import { ICareerApplication, NOTICE_PERIODS } from "./careerForm.interface";

const required = { type: String, required: true, trim: true };
const optional = { type: String, trim: true };

const applicationSchema = new Schema<ICareerApplication>(
  {
    // jobs are subdocuments, so there is no "ref" / populate here
    jobTitle: { type: Schema.Types.ObjectId, required: true, index: true },
    fullName: required,
    emailAddress: { ...required, lowercase: true },
    phone: required,
    currentLocation: required,
    totalExperience: required,
    currentCTC: optional,
    expectedCTC: optional,
    noticPeriod: { type: String, enum: NOTICE_PERIODS, required: true },
    linkdin: optional,
    portfolio: optional,
    resume: required,
    message: optional,
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const CareerApplication = mongoose.model<ICareerApplication>(
  "CareerApplication",
  applicationSchema,
);
