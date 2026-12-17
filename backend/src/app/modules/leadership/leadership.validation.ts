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

// ---------- Section ----------

export const leadershipSchema = z.object({
  badge: localized("Badge"),
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  subTitle: localized("Subtitle"),
});

export const leadershipUpdateSchema = z.object({
  badge: partialLocalized("Badge"),
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  subTitle: partialLocalized("Subtitle"),
});

// ---------- Single leader ----------

export const addLeaderSchema = z.object({
  designation: localized("Designation"),
  name: localized("Name"),
  shortDesc: localized("Short description"),
  status: statusEnum.optional(),
  img: z.string().optional(),
});

export const updateLeaderSchema = z.object({
  designation: partialLocalized("Designation"),
  name: partialLocalized("Name"),
  shortDesc: partialLocalized("Short description"),
  status: statusEnum.optional(),
  img: z.string().optional(),
});
