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

// updates: either language can be sent alone
const partialLocalized = (label: string, min = 2) =>
  localized(label, min).partial().optional();

const statusEnum = z.enum(["active", "inactive"]);

// multipart/form-data sends numbers as strings -> coerce, then range-check
const starRating = z.coerce
  .number()
  .int("Star rating must be a whole number")
  .min(1, "Star rating must be at least 1")
  .max(5, "Star rating cannot be more than 5");

// ---------- Section ----------

export const testimonialsSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  subTitle: localized("Subtitle"),
});

export const testimonialsUpdateSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  subTitle: partialLocalized("Subtitle"),
});

// ---------- Single review ----------

export const addReviewSchema = z.object({
  name: localized("Name"),
  designation: localized("Designation"),
  desc: localized("Review", 5),
  starRating,
  status: statusEnum.optional(),
  img: z.string().optional(),
});

export const updateReviewSchema = z.object({
  name: partialLocalized("Name"),
  designation: partialLocalized("Designation"),
  desc: partialLocalized("Review", 5),
  starRating: starRating.optional(),
  status: statusEnum.optional(),
  img: z.string().optional(),
});
