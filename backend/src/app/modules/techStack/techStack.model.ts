import mongoose, { Schema } from "mongoose";
import { ITechStack } from "./techStack.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedField = {
  type: new Schema(localizedText, { _id: false }),
  required: true,
};

// One technology card: logo + name ("Bootstrap") + label ("FRONTEND").
// Keeps its own _id so a single card can be updated / deleted.
const categorySchema = new Schema({
  logo: { type: String, trim: true }, // Cloudinary image URL
  title: localizedField,
  subTitle: localizedField,
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
});

const techStackSchema: Schema = new Schema(
  {
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    category: { type: [categorySchema], default: [] },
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
export const TechStack = mongoose.model<ITechStack>(
  "TechStack",
  techStackSchema,
  "techstacks",
);
