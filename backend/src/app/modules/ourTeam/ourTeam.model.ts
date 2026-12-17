import mongoose, { Schema } from "mongoose";
import { ITeam } from "./ourTeam.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedField = {
  type: new Schema(localizedText, { _id: false }),
  required: true,
};

// Keeps its own _id so a single member can be updated / deleted
const memberSchema = new Schema({
  img: { type: String, trim: true }, // Cloudinary image URL
  designation: localizedField,
  name: localizedField,
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
});

const teamSchema: Schema = new Schema(
  {
    badge: localizedField,
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    ledershipList: { type: [memberSchema], default: [] },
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

// Uses the default collection name ("teams").
// If you already have data in another collection, pass its name as a 3rd argument.
export const Team = mongoose.model<ITeam>("Team", teamSchema);
