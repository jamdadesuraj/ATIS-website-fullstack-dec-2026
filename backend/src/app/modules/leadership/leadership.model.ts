import mongoose, { Schema } from "mongoose";
import { ILedership } from "./leadership.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedField = {
  type: new Schema(localizedText, { _id: false }),
  required: true,
};

// Keeps its own _id so a single leader can be updated / deleted
const leaderSchema = new Schema({
  img: { type: String, trim: true }, // Cloudinary image URL
  designation: localizedField,
  name: localizedField,
  shortDesc: localizedField,
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
});

const leadershipSchema: Schema = new Schema(
  {
    badge: localizedField,
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    ledershipList: { type: [leaderSchema], default: [] },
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

// Uses the default collection name ("leaderships").
// If you already have data in another collection, pass its name as a 3rd argument.
export const Leadership = mongoose.model<ILedership>(
  "Leadership",
  leadershipSchema,
);
