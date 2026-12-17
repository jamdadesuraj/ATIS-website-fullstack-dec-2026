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
const partialLocalized = (label: string, min = 2) =>
  localized(label, min).partial().optional();

const statusEnum = z.enum(["active", "inactive"]);

// ---------- Single award ----------

const awardItemSchema = z.object({
  yr: localized("Year", 1),
  title: localized("Award title"),
  subTitle: localized("Award subtitle"),
  status: statusEnum.optional(),
});

// ---------- Section ----------

export const awardsSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  subTitle: localized("Subtitle"),
  // optional: awards can also be added one by one later
  awardsList: z.array(awardItemSchema).max(100).optional(),
});

export const awardsUpdateSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  subTitle: partialLocalized("Subtitle"),
});

export const addAwardSchema = awardItemSchema;

export const updateAwardSchema = z.object({
  yr: partialLocalized("Year", 1),
  title: partialLocalized("Award title"),
  subTitle: partialLocalized("Award subtitle"),
  status: statusEnum.optional(),
});
