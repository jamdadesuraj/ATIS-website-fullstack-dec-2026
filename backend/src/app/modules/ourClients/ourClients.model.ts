import mongoose, { Schema } from "mongoose";
import { IOurClients } from "./ourClients.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const localizedField = {
  type: new Schema(localizedText, { _id: false }),
  required: true,
};

// One client logo card. Keeps its own _id so a single
// logo can be updated / deleted.
const clientSchema = new Schema({
  logo: { type: String, trim: true }, // Cloudinary image URL
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
});

const ourClientsSchema: Schema = new Schema(
  {
    title: localizedField,
    highlightText: localizedField,
    subTitle: localizedField,
    clientList: { type: [clientSchema], default: [] },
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
export const OurClients = mongoose.model<IOurClients>(
  "OurClients",
  ourClientsSchema,
  "ourclients",
);
