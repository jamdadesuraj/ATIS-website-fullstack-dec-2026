import { Document, Types } from "mongoose";

export const NOTICE_PERIODS = [
  "immediate",
  "15 days",
  "30 days",
  "60 days",
  "90 days",
] as const;

export interface ICareerApplication extends Document {
  jobTitle: Types.ObjectId; // _id of a job inside CareerList.careerList
  fullName: string;
  emailAddress: string;
  phone: string;
  currentLocation: string;
  totalExperience: string;
  currentCTC?: string;
  expectedCTC?: string;
  noticPeriod: (typeof NOTICE_PERIODS)[number];
  linkdin?: string;
  portfolio?: string;
  resume: string;
  message?: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
