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
  z
    .object({
      en: z
        .string()
        .trim()
        .min(min, `${label} (English) is too short`)
        .optional(),
      ar: z
        .string()
        .trim()
        .min(min, `${label} (Arabic) is too short`)
        .optional(),
    })
    .optional();

const statusEnum = z.enum(["active", "inactive"]);

// e.g. { value: "500+", label: { en: "Software Developed", ar: "..." } }
const counterSchema = z.object({
  value: z.string().trim().min(1, "Counter value is required"),
  label: localized("Counter label"),
});

const countersSchema = z
  .array(counterSchema)
  .max(4, "Maximum 4 counters allowed");

export const homeBannerSchema = z.object({
  subTitle: localized("Subtitle"),
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  shortDesc: localized("Short description"),
  slidingText: localized("Sliding text"),
  counters: countersSchema.optional(),
  bgVideo: z.string().optional(),
  bannerVideo: z.string().optional(),
  status: statusEnum.optional(),
});

export const homeBannerUpdateSchema = z.object({
  subTitle: partialLocalized("Subtitle"),
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  shortDesc: partialLocalized("Short description"),
  slidingText: partialLocalized("Sliding text"),
  // When sent, the full counters list replaces the old one
  counters: countersSchema.optional(),
  bgVideo: z.string().optional(),
  bannerVideo: z.string().optional(),
  status: statusEnum.optional(),
});
