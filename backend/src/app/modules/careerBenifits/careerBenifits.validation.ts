import { z } from "zod";

const localized = (label: string) =>
  z.object({
    en: z
      .string()
      .trim()
      .min(2, `${label} (English) must be at least 2 characters`),
    ar: z
      .string()
      .trim()
      .min(2, `${label} (Arabic) must be at least 2 characters`),
  });

const partialLocalized = (label: string) =>
  localized(label).partial().optional();

const featureSchema = z.object({
  icon: z.string().trim().optional(),
  title: localized("Feature title"),
  subTitle: localized("Feature subtitle"),
  status: z.enum(["active", "inactive"]).default("active"),
});

const featuresListSchema = z
  .array(featureSchema)
  .min(1, "At least one feature is required");

export const careerBenefitsSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text"),
  subTitle: localized("Subtitle"),
  featuresList: featuresListSchema,
});

export const updateCareerBenefitsSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text"),
  subTitle: partialLocalized("Subtitle"),
  // if sent, the whole list is replaced (each item must be complete)
  featuresList: featuresListSchema.optional(),
});
