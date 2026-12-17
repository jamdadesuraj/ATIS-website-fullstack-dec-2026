/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose, { Schema } from "mongoose";
import {
  IAITrasformation,
  IAITrasformations,
} from "./aiTrasformation.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedField = {
  type: new Schema(localizedText, { _id: false }),
  required: true,
};

// "What's Included" item
const includeSchema = new Schema(
  {
    label: localizedField,
  },
  { _id: false },
);

// Strategy card (Discover / Plan / Build / Launch & Grow)
const strategySchema = new Schema(
  {
    name: localizedField,
    img: { type: String, trim: true },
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

const jsonOptions = { transform: formatDates };

// one AI Trasformation item inside the section (has its own _id)
const trasformationSchema = new Schema<IAITrasformations>(
  {
    // Section 1
    title: localizedField,
    subTitle: localizedField,
    img: { type: String, trim: true },
    name: localizedField,
    desc: localizedField,
    includes: { type: [includeSchema], default: [] },

    // Section 2
    strategyTitle: localizedField,
    highlightText: localizedField,
    strategySubTitle: localizedField,
    strategies: { type: [strategySchema], default: [] },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true, toJSON: jsonOptions },
);

// the page heading (title, highlightText, subTitle) + list of items
const aiTrasformationSchema = new Schema<IAITrasformation>(
  {
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    trasformation: { type: [trasformationSchema], default: [] },
  },
  { timestamps: true, toJSON: jsonOptions },
);

// Own model name: "HomeBanner" is already used by the home banner module
export const AITrasformation = mongoose.model<IAITrasformation>(
  "AITrasformation",
  aiTrasformationSchema,
);
