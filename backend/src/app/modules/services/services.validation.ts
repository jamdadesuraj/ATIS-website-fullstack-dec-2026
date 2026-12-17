import { z } from "zod";
import { MAX_IMAGES } from "./services.interface";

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

/* ---------- section (title / highlightText / subTitle) ---------- */

export const createSectionSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  subTitle: localized("Subtitle"),
});

export const updateSectionSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  subTitle: partialLocalized("Subtitle"),
  isDeleted: z.preprocess(toBoolean, z.boolean().optional()),
});

/* ---------- service item ---------- */

const includeItem = z.object({
  label: localized("Include label", 1),
});

// img = existing image URL to keep. Leave it out to use a newly uploaded file
const strategyItem = z.object({
  title: localized("Strategy title"),
  img: z.string().optional(),
});

const strategyList = z
  .array(strategyItem)
  .max(MAX_IMAGES, `At most ${MAX_IMAGES} strategy items are allowed`);

export const serviceSchema = z.object({
  img: z.string().min(1, "Main image is required"),
  serviceName: localized("Service name"),
  subTitle: localized("Subtitle"),
  shortDesc: localized("Short description"),
  desc: localized("Description", 1).optional(),
  includes: z.array(includeItem).default([]),
  StrategyTitle: localized("Strategy title"),
  StrategySubTitle: localized("Strategy subtitle"),
  Strategy: strategyList.default([]),
});

export const updateServiceSchema = z.object({
  serviceName: partialLocalized("Service name"),
  subTitle: partialLocalized("Subtitle"),
  shortDesc: partialLocalized("Short description"),
  desc: partialLocalized("Description", 1),
  StrategyTitle: partialLocalized("Strategy title"),
  StrategySubTitle: partialLocalized("Strategy subtitle"),

  // arrays are replaced as a whole, so every item must be complete
  includes: z.array(includeItem).optional(),
  Strategy: strategyList.optional(),

  isDeleted: z.preprocess(toBoolean, z.boolean().optional()),
});

export type CreateSectionInput = z.infer<typeof createSectionSchema>;
export type UpdateSectionInput = z.infer<typeof updateSectionSchema>;
export type CreateServiceInput = z.infer<typeof serviceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
