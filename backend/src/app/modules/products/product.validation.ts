import { z } from "zod";

const localized = (label: string, min = 2) =>
  z.object({
    en: z
      .string()
      .trim()
      .min(min, `${label} (English) must be at least ${min} characters`),
    ar: z
      .string()
      .trim()
      .min(min, `${label} (Arabic) must be at least ${min} characters`),
  });

const partialLocalized = (label: string, min = 2) =>
  localized(label, min).partial().optional();

// form-data sends booleans as strings
const toBoolean = (v: unknown) => {
  if (v === "true") return true;
  if (v === "false") return false;
  return v === "" ? undefined : v;
};

const row = z.object({
  label: localized("Label", 1),
  value: localized("Value", 1),
});

// top section (add + edit)
export const headingSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text"),
  subTitle: localized("Sub title"),
});

export const productSchema = z.object({
  images: z.array(z.string()).min(1, "At least one image is required"),
  category: localized("Category"),
  productName: localized("Product name"),
  shortDesc: localized("Short description"),
  specifications: z.array(row).default([]),
  desc: localized("Description", 1).optional(),
});

export const updateProductSchema = z.object({
  category: partialLocalized("Category"),
  productName: partialLocalized("Product name"),
  shortDesc: partialLocalized("Short description"),
  desc: partialLocalized("Description", 1),

  // arrays are replaced as a whole, so every item must be complete
  specifications: z.array(row).optional(),

  // image URLs to remove from the product
  removeImages: z.array(z.string()).optional(),
  isDeleted: z.preprocess(toBoolean, z.boolean().optional()),
});

export type HeadingInput = z.infer<typeof headingSchema>;
export type CreateProductInput = z.infer<typeof productSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
