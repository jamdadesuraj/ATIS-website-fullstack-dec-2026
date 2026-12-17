import mongoose, { Schema } from "mongoose";
import { ICareerBenifits } from "./careerBenifits.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const featureSchema = new Schema(
  {
    icon: { type: String, trim: true },
    title: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { _id: false },
);

const careerBenefitsSchema = new Schema<ICareerBenifits>(
  {
    title: { type: localizedText, required: true },
    highlightText: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    featuresList: {
      type: [featureSchema],
      required: true,
      validate: {
        validator: (v: unknown[]) => v.length > 0,
        message: "At least one feature is required",
      },
    },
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

export const CareerBenefits = mongoose.model<ICareerBenifits>(
  "CareerBenefits",
  careerBenefitsSchema,
);
