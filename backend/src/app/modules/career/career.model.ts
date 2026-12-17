import mongoose, { Schema } from "mongoose";
import { ICareerList } from "./career.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const requiredText = { type: localizedText, required: true };

const labelSchema = new Schema({ lable: requiredText }, { _id: false });

// each career keeps its own _id, useful for detail / apply pages
const careerSchema = new Schema({
  category: requiredText,
  jobTitle: requiredText,
  shortDesc: requiredText,
  location: requiredText,
  jobType: requiredText,
  experience: requiredText,
  salaryRange: requiredText,
  openings: requiredText,
  role: requiredText,
  responsibilities: requiredText,
  requirements: requiredText,
  Skills: { type: [labelSchema], default: [] },
  whatWeOffer: { type: [labelSchema], default: [] },
  img: { type: String, trim: true },
  status: { type: String, enum: ["active", "inactive"], default: "active" },
});

const careerListSchema = new Schema<ICareerList>(
  {
    title: requiredText,
    highlightText: requiredText,
    subTitle: requiredText,
    // jobs are added one at a time, so a new section starts empty
    careerList: { type: [careerSchema], default: [] },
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

export const CareerList = mongoose.model<ICareerList>(
  "CareerList",
  careerListSchema,
);
