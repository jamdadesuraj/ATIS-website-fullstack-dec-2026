import mongoose, { Schema } from "mongoose";
import { IAiTools } from "./aiTools.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedField = {
  type: new Schema(localizedText, { _id: false }),
  required: true,
};

// Keeps its own _id so a single tool can be updated / deleted
const toolSchema = new Schema({
  logo: { type: String, trim: true }, // Cloudinary image URL (optional, like old data)
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
});

const aiToolsSchema: Schema = new Schema(
  {
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    aiToolList: { type: [toolSchema], default: [] },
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

// 3rd argument = your EXISTING collection name, so old data is read.
// Check the real name in MongoDB (Compass/Atlas) and change it if different.
export const AiTools = mongoose.model<IAiTools>(
  "AiTools",
  aiToolsSchema,
  "aitools",
);
