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

    // optional: what the enquiry is about (a key from SUBJECTS)
    subject: { type: String, trim: true, maxlength: 100 },

    message: { type: String, required: true, trim: true, maxlength: 2000 },
    isDeleted: { type: Boolean, default: false },
  },
  {
    // createdAt / updatedAt are sent as ISO strings; the admin UI formats them
    timestamps: true,
  },
);

export const Contact = mongoose.model<IContact>("Contact", contactSchema);
