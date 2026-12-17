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

// Images arrive as files; statuses (optional) match them by index
// e.g. imgStatuses = ["active", "inactive", "active"]
const imgStatusesSchema = z.array(statusEnum).max(30).optional();

export const workCultureSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  subTitle: localized("Subtitle"),
  imgStatuses: imgStatusesSchema,
});

export const workCultureUpdateSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  subTitle: partialLocalized("Subtitle"),
});

export const addImagesSchema = z.object({
  imgStatuses: imgStatusesSchema,
});

export const updateImageSchema = z.object({
  status: statusEnum.optional(),
  img: z.string().optional(),
});
