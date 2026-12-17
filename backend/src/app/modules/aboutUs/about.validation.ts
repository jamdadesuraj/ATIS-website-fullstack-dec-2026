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
const partialLocalized = (label: string) =>
  localized(label).partial().optional();

const highlightSchema = z.object({
  icon: z.string().trim().min(1, "Highlight icon is required"),
  title: localized("Highlight title"),
  desc: localized("Highlight description"),
});

export const aboutUsSchema = z.object({
  title: localized("Title"),
  subTitle: localized("Subtitle"),
  highlightsTitle: localized("Highlights title"),
  shortDesc: localized("Short description"),
  img: z.string().min(1, "Image is required"),
  highlights: z.array(highlightSchema).optional(),
  isDeleted: z.boolean().optional(),
});

export const aboutUsUpdateSchema = z.object({
  title: partialLocalized("Title"),
  subTitle: partialLocalized("Subtitle"),
  highlightsTitle: partialLocalized("Highlights title"),
  shortDesc: partialLocalized("Short description"),
  img: z.string().optional(),
  // arrays are replaced as a whole, so every item must be complete
  highlights: z.array(highlightSchema).optional(),
  isDeleted: z.boolean().optional(),
});
