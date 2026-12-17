import { z } from "zod";

export const MAX_STRATEGIES = 8;
export const MAX_INCLUDES = 20;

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

/* ---------- section (title / highlightText / subTitle) ---------- */

export const createSectionSchema = z.object({
  title: localized("Title"),
  highlightText: localized("Highlight text", 1),
  subTitle: localized("Subtitle"),
});

export const updateSectionSchema = z.object({
  title: partialLocalized("Title"),
  highlightText: partialLocalized("Highlight text", 1),
  subTitle: partialLocalized("Subtitle"),
});

/* ---------- item ---------- */

// "What's Included" line
const includeSchema = z.object({
  label: localized("Included item"),
});

const includesSchema = z
  .array(includeSchema)
  .max(MAX_INCLUDES, `Maximum ${MAX_INCLUDES} included items allowed`);

// Strategy card. `img` is only the already-saved URL (kept on update);
// new images arrive as files named strategyImg0, strategyImg1, ...
const strategySchema = z.object({
  name: localized("Strategy name"),
  img: z.string().optional(),
});

const strategiesSchema = z
  .array(strategySchema)
  .max(MAX_STRATEGIES, `Maximum ${MAX_STRATEGIES} strategy cards allowed`);

export const aiTrasformationSchema = z.object({
  // Section 1
  title: localized("Title"),
  subTitle: localized("Subtitle"),
  name: localized("Name"),
  desc: localized("Description"),
  includes: includesSchema.optional(),
  img: z.string().optional(),

  // Section 2
  strategyTitle: localized("Strategy title"),
  highlightText: localized("Highlight text", 1),
  strategySubTitle: localized("Strategy subtitle"),
  strategies: strategiesSchema.optional(),

  status: statusEnum.optional(),
});

export const aiTrasformationUpdateSchema = z.object({
  // Section 1
  title: partialLocalized("Title"),
  subTitle: partialLocalized("Subtitle"),
  name: partialLocalized("Name"),
  desc: partialLocalized("Description"),
  // When sent, the full list replaces the old one
  includes: includesSchema.optional(),
  img: z.string().optional(),

  // Section 2
  strategyTitle: partialLocalized("Strategy title"),
  highlightText: partialLocalized("Highlight text", 1),
  strategySubTitle: partialLocalized("Strategy subtitle"),
  // When sent, the full list replaces the old one
  strategies: strategiesSchema.optional(),

  status: statusEnum.optional(),
});

export type CreateSectionInput = z.infer<typeof createSectionSchema>;
export type UpdateSectionInput = z.infer<typeof updateSectionSchema>;
export type CreateAITrasformationInput = z.infer<typeof aiTrasformationSchema>;
export type UpdateAITrasformationInput = z.infer<
  typeof aiTrasformationUpdateSchema
>;
