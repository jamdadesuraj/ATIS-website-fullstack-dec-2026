import mongoose, { Schema } from "mongoose";
import { ITestimonials } from "./testimonials.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedField = {
  type: new Schema(localizedText, { _id: false }),
  required: true,
};

// Keeps its own _id so a single review can be updated / deleted
const reviewSchema = new Schema({
  img: { type: String, trim: true }, // Cloudinary image URL
  name: localizedField,
  designation: localizedField,
  desc: localizedField,
  starRating: { type: Number, required: true, min: 1, max: 5 },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
});

const testimonialsSchema: Schema = new Schema(
  {
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    reviewList: { type: [reviewSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret: any) {
        ret.createdAt = new Date(ret.createdAt).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
        });
        ret.updatedAt = new Date(ret.updatedAt).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
        });
        return ret;
      },
    },
  },
);

// Uses the default collection name ("testimonials").
// If you already have data in another collection, pass its name as a 3rd argument.
export const Testimonials = mongoose.model<ITestimonials>(
  "Testimonials",
  testimonialsSchema,
);
