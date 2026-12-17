import mongoose, { Schema } from "mongoose";
import { IContact } from "./contacts.interface";

const contactSchema: Schema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    emailAddress: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 150,
    },
    phone: { type: String, required: true, trim: true, maxlength: 25 },

    // optional: which service / product the enquiry is about
    // NOTE: ref names must match the names used in mongoose.model(...) for those collections
    services: { type: Schema.Types.ObjectId, ref: "Services" },
    products: { type: Schema.Types.ObjectId, ref: "Products" },

    message: { type: String, required: true, trim: true, maxlength: 2000 },
    isDeleted: { type: Boolean, default: false },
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

export const Contact = mongoose.model<IContact>("Contact", contactSchema);
