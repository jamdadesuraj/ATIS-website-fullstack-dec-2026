/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose, { Schema } from "mongoose";
import { ISEOPages } from "./seoPages.interface";
import { ALL_FIELDS } from "./seoPages.constants";

const localizedText = new Schema(
  {
    en: { type: String, default: "", trim: true },
    ar: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const definition: Record<string, any> = {
  ...Object.fromEntries(
    ALL_FIELDS.map((f) => [f, { type: localizedText, default: () => ({}) }]),
  ),
  isDeleted: { type: Boolean, default: false },
};

const seoPagesSchema = new Schema<ISEOPages>(definition, { timestamps: true });

export const SEOPages = mongoose.model<ISEOPages>("SEOPages", seoPagesSchema);
