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

const processSchema = z.object({
  icon: z.string().trim().optional(),
  title: localized("Process title"),
  subTitle: localized("Process subtitle"),
  status: z.enum(["active", "inactive"]).default("active"),
});

const processListSchema = z
  .array(processSchema)
  .min(1, "At least one process is required");

export const workProcessSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text"),
  subTitle: localized("Subtitle"),
  processList: processListSchema,
});

export const updateWorkProcessSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text"),
  subTitle: partialLocalized("Subtitle"),
  // if sent, the whole list is replaced (each item must be complete)
  processList: processListSchema.optional(),
});
