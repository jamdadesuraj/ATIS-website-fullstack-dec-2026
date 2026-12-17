import mongoose, { Schema } from "mongoose";
import { IBlogList } from "./blogs.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedField = {
  type: new Schema(localizedText, { _id: false }),
  required: true,
};

// One blog post. Keeps its own _id so a single post can be
// read / updated / deleted.
const blogSchema = new Schema({
  img: { type: String, trim: true }, // Cloudinary image URL
  category: localizedField,
  title: localizedField,
  shortDesc: localizedField,
  desc: localizedField,
  readTime: localizedField,
  author: localizedField,
  blockquote: localizedField,
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
});

const blogListSchema: Schema = new Schema(
  {
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    blogList: { type: [blogSchema], default: [] },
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
export const Blog = mongoose.model<IBlogList>("Blog", blogListSchema, "blogs");
