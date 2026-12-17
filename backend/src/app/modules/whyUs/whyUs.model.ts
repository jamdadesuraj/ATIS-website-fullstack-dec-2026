import mongoose, { Schema } from "mongoose";
import { IWhyChooseUs } from "./whyUs.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const featureSchema = new Schema(
  {
    icon: { type: String, required: true, trim: true },
    title: { type: localizedText, required: true },
    desc: { type: localizedText, required: true },
  },
  { _id: false },
);

const whyChooseUsSchema = new Schema<IWhyChooseUs>(
  {
    title: { type: localizedText, required: true },
    highlightText: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    features: {
      type: [featureSchema],
      required: true,
      validate: {
        validator: (v: unknown[]) => v.length > 0,
        message: "At least one feature is required",
      },
    },
    isDeleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (_doc, ret: any) {
        for (const key of ["createdAt", "updatedAt"]) {
          if (ret[key]) {
            ret[key] = new Date(ret[key]).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            });
          }
        }
        return ret;
      },
    },
  },
);

export const WhyChooseUs = mongoose.model<IWhyChooseUs>(
  "WhyChooseUs",
  whyChooseUsSchema,
);
