/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose, { Schema } from "mongoose";
import { IProduct, IProducts, MAX_IMAGES } from "./product.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const rowSchema = new Schema(
  {
    label: { type: localizedText, required: true },
    value: { type: localizedText, required: true },
  },
  { _id: false },
);

const formatDates = (_doc: unknown, ret: any) => {
  for (const key of ["createdAt", "updatedAt"]) {
    if (ret[key]) {
      ret[key] = new Date(ret[key]).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      });
    }
  }
  return ret;
};

const options = {
  timestamps: true,
  toJSON: { virtuals: true, transform: formatDates },
};

const productItemSchema = new Schema<IProduct>(
  {
    images: {
      type: [String],
      validate: {
        validator: (v: string[]) => v.length >= 1 && v.length <= MAX_IMAGES,
        message: `A product needs between 1 and ${MAX_IMAGES} images`,
      },
    },
    category: { type: localizedText, required: true },
    productName: { type: localizedText, required: true },
    shortDesc: { type: localizedText, required: true },
    specifications: { type: [rowSchema], default: [] },
    desc: { type: localizedText },
    isDeleted: { type: Boolean, default: false },
  },
  options,
);

const productsSchema = new Schema<IProducts>(
  {
    title: { type: localizedText, required: true },
    highlightText: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    product: { type: [productItemSchema], default: [] },
    isDeleted: { type: Boolean, default: false },
  },
  options,
);

// new collection name, so old one-document-per-product data does not clash
export const Products = mongoose.model<IProducts>(
  "ProductSection",
  productsSchema,
);
