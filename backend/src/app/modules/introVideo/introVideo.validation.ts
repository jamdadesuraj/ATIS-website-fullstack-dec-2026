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

// e.g. { title: { en: "We build apps", ar: "..." } }
const textItemSchema = z.object({
  title: localized("Title"),
});

const textListSchema = z
  .array(textItemSchema)
  .min(1, "At least one title is required")
  .max(10, "Maximum 10 titles allowed");

export const introVideoSchema = z.object({
  text: textListSchema,
  bgVideo: z.string().optional(),
});

export const introVideoUpdateSchema = z.object({
  // When sent, the full titles list replaces the old one
  text: textListSchema.optional(),
  bgVideo: z.string().optional(),
});
