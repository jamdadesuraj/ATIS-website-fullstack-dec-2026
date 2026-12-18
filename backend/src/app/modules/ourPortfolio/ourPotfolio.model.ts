import mongoose, { Schema } from "mongoose";
import { IPortfolioSection } from "./ourPotfolio.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedField = {
  type: new Schema(localizedText, { _id: false }),
  required: true,
};

// One project card: image + project name ("Interior Design App")
// + category ("Mobile Apps" - used for the filter tabs).
// Keeps its own _id so a single project can be updated / deleted.
const portfolioItemSchema = new Schema({
  img: { type: String, trim: true }, // Cloudinary image URL
  category: localizedField,
  projectName: localizedField,
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
});

const portfolioSchema: Schema = new Schema(
  {
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    portfolioList: { type: [portfolioItemSchema], default: [] },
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

// 3rd argument = collection name. If you already have data in another
// collection, change it here (check the real name in Compass / Atlas).
export const Portfolio = mongoose.model<IPortfolioSection>(
  "Portfolio",
  portfolioSchema,
  "portfolios",
);
