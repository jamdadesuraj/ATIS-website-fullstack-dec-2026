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
export const techStackSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  subTitle: localized("Subtitle"),
});

export const techStackUpdateSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  subTitle: partialLocalized("Subtitle"),
});

// ---------- One technology card ----------
export const categorySchema = z.object({
  title: localized("Name"),
  subTitle: localized("Category label"),
  status: statusEnum.optional(),
});

export const categoryUpdateSchema = z.object({
  title: partialLocalized("Name"),
  subTitle: partialLocalized("Category label"),
  status: statusEnum.optional(),
  logo: z.string().optional(),
});
