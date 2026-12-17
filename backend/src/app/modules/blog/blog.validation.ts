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
export const blogListSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  subTitle: localized("Subtitle"),
});

export const blogListUpdateSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  subTitle: partialLocalized("Subtitle"),
});

// ---------- One blog post ----------
export const blogSchema = z.object({
  category: localized("Category"),
  title: localized("Title"),
  shortDesc: localized("Short description"),
  desc: localized("Description"),
  readTime: localized("Read time", 1),
  author: localized("Author"),
  blockquote: localized("Blockquote"),
  status: statusEnum.optional(),
});

export const blogUpdateSchema = z.object({
  category: partialLocalized("Category"),
  title: partialLocalized("Title"),
  shortDesc: partialLocalized("Short description"),
  desc: partialLocalized("Description"),
  readTime: partialLocalized("Read time", 1),
  author: partialLocalized("Author"),
  blockquote: partialLocalized("Blockquote"),
  status: statusEnum.optional(),
  img: z.string().optional(),
});
