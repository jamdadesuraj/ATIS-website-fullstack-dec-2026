/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose, { Schema } from "mongoose";
import { IService, IServices, MAX_IMAGES } from "./services.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const includeSchema = new Schema(
  {
    label: { type: localizedText, required: true },
  },
  { _id: false },
);

const strategySchema = new Schema(
  {
    title: { type: localizedText, required: true },
    img: { type: String, required: true },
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

// one service card inside the section (has its own _id)
const serviceSchema = new Schema<IService>(
  {
    img: { type: String, required: true },
    serviceName: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    shortDesc: { type: localizedText, required: true },
    desc: { type: localizedText },
    includes: { type: [includeSchema], default: [] },
    StrategyTitle: { type: localizedText, required: true },
    StrategySubTitle: { type: localizedText, required: true },
    Strategy: {
      type: [strategySchema],
      default: [],
      validate: {
        validator: (v: unknown[]) => v.length <= MAX_IMAGES,
        message: `A service can have at most ${MAX_IMAGES} strategy items`,
      },
    },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: jsonOptions },
);

// the Services section: heading text + list of services
const servicesSchema = new Schema<IServices>(
  {
    title: { type: localizedText, required: true },
    highlightText: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    service: { type: [serviceSchema], default: [] },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: jsonOptions },
);

export const Services = mongoose.model<IServices>("Services", servicesSchema);
