import mongoose, { Schema } from "mongoose";
import { IHomeBanner } from "./homeBanner.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedField = {
  type: new Schema(localizedText, { _id: false }),
  required: true,
};

const counterSchema = new Schema(
  {
    value: { type: String, required: true, trim: true },
    label: localizedField,
  },
  { _id: false },
);

const homeBannerSchema: Schema = new Schema(
  {
    subTitle: localizedField,
    title: localizedField,
    highlightText: localizedField,
    shortDesc: localizedField,
    slidingText: localizedField,
    counters: { type: [counterSchema], default: [] },
    bgVideo: { type: String, trim: true }, // image or video URL
    bannerVideo: { type: String, trim: true }, // image or video URL
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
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

export const HomeBanner = mongoose.model<IHomeBanner>(
  "HomeBanner",
  homeBannerSchema,
);
