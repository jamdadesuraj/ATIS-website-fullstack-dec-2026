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
  icon: z.string().trim().min(1, "Feature icon is required"),
  title: localized("Feature title"),
  desc: localized("Feature description"),
});

const featuresSchema = z
  .array(featureSchema)
  .min(1, "At least one feature is required");

export const whyChooseUsSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text"),
  subTitle: localized("Subtitle"),
  features: featuresSchema,
});

export const updateWhyChooseUsSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text"),
  subTitle: partialLocalized("Subtitle"),
  // if sent, the whole features array is replaced (each item must be complete)
  features: featuresSchema.optional(),
});
