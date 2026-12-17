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

const optionalLocalized = (label: string, min = 2) =>
  localized(label, min).optional();
const partialLocalized = (label: string, min = 2) =>
  localized(label, min).partial().optional();

// form-data sends booleans as strings
const toBoolean = (v: unknown) => {
  if (v === "true") return true;
  if (v === "false") return false;
  return v === "" ? undefined : v;
};

/* ---------- section (title / highlightText / subTitle) ---------- */

export const createSectionSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  subTitle: localized("Sub-title"),
});

export const updateSectionSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  subTitle: partialLocalized("Sub-title"),
  isDeleted: z.preprocess(toBoolean, z.boolean().optional()),
});

/* ---------- industry item ---------- */

const labelRow = z.object({
  label: localized("Label", 1),
});

const counterRow = z.object({
  label: localized("Counter label", 1),
  value: localized("Counter value", 1),
});

export const industrySchema = z.object({
  img: z.string().min(1, "Image is required"),
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  subTitle: localized("Sub-title"),
  shortDesc: localized("Short description"),
  challengesTitle: localized("Challenges title"),
  whyTitle: localized("Why title"),
  challenges: z.array(labelRow).default([]),
  Why: z.array(labelRow).default([]),
  counter: z.array(counterRow).default([]),
  desc: optionalLocalized("Description", 1),
});

export const updateIndustrySchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  subTitle: partialLocalized("Sub-title"),
  shortDesc: partialLocalized("Short description"),
  challengesTitle: partialLocalized("Challenges title"),
  whyTitle: partialLocalized("Why title"),
  desc: partialLocalized("Description", 1),

  // arrays are replaced as a whole, so every item must be complete
  challenges: z.array(labelRow).optional(),
  Why: z.array(labelRow).optional(),
  counter: z.array(counterRow).optional(),

  isDeleted: z.preprocess(toBoolean, z.boolean().optional()),
});

export type CreateSectionInput = z.infer<typeof createSectionSchema>;
export type UpdateSectionInput = z.infer<typeof updateSectionSchema>;
export type CreateIndustryInput = z.infer<typeof industrySchema>;
export type UpdateIndustryInput = z.infer<typeof updateIndustrySchema>;
