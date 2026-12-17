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

// ---------- Section ----------
export const portfolioSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  subTitle: localized("Subtitle"),
});

export const portfolioUpdateSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  subTitle: partialLocalized("Subtitle"),
});

// ---------- One project card ----------
export const portfolioItemSchema = z.object({
  category: localized("Category"),
  projectName: localized("Project name"),
  status: statusEnum.optional(),
});

export const portfolioItemUpdateSchema = z.object({
  category: partialLocalized("Category"),
  projectName: partialLocalized("Project name"),
  status: statusEnum.optional(),
  img: z.string().optional(),
});
