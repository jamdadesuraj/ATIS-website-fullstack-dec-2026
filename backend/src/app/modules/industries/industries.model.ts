/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose, { Schema } from "mongoose";
import { IIndustrie, IIndustries } from "./industries.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

// used by challenges and Why
const labelSchema = new Schema(
  {
    label: { type: localizedText, required: true },
  },
  { _id: false },
);

const counterSchema = new Schema(
  {
    label: { type: localizedText, required: true },
    value: { type: localizedText, required: true },
  },
  { _id: false },
);

const formatDates = (_doc: any, ret: any) => {
  const fmt = (d: unknown) =>
    new Date(d as string).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  if (ret.createdAt) ret.createdAt = fmt(ret.createdAt);
  if (ret.updatedAt) ret.updatedAt = fmt(ret.updatedAt);
  return ret;
};

const jsonOptions = { virtuals: true, transform: formatDates };

// one industry card inside the section (has its own _id)
const industrySchema = new Schema<IIndustrie>(
  {
    img: { type: String, required: true },
    title: { type: localizedText, required: true },
    highlightText: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    shortDesc: { type: localizedText, required: true },
    challengesTitle: { type: localizedText, required: true },
    whyTitle: { type: localizedText, required: true },
    challenges: { type: [labelSchema], default: [] },
    Why: { type: [labelSchema], default: [] },
    counter: { type: [counterSchema], default: [] },
    desc: { type: localizedText },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: jsonOptions },
);

// the Industries section: heading text + list of industries
const industriesSchema = new Schema<IIndustries>(
  {
    title: { type: localizedText, required: true },
    highlightText: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    industry: { type: [industrySchema], default: [] },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: jsonOptions },
);

export const Industries = mongoose.model<IIndustries>(
  "Industries",
  industriesSchema,
);
