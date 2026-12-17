import mongoose, { Schema } from "mongoose";
import { IIntroVideo } from "./introVideo.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedField = {
  type: new Schema(localizedText, { _id: false }),
  required: true,
};

// One of the multiple titles shown over the background video
const textSchema = new Schema(
  {
    title: localizedField,
  },
  { _id: false },
);

const introVideoSchema: Schema = new Schema(
  {
    text: { type: [textSchema], default: [] },
    bgVideo: { type: String, trim: true }, // Cloudinary video URL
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
export const IntroVideo = mongoose.model<IIntroVideo>(
  "IntroVideo",
  introVideoSchema,
  "introvideos",
);
