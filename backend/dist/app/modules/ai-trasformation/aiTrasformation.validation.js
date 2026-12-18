"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiTrasformationUpdateSchema = exports.aiTrasformationSchema = exports.updateSectionSchema = exports.createSectionSchema = exports.MAX_INCLUDES = exports.MAX_STRATEGIES = void 0;
const zod_1 = require("zod");
exports.MAX_STRATEGIES = 8;
exports.MAX_INCLUDES = 20;
const localized = (label, min = 2) => zod_1.z.object({
    en: zod_1.z
        .string()
        .trim()
        .min(min, `${label} (English) must be at least ${min} characters`),
    ar: zod_1.z
        .string()
        .trim()
        .min(min, `${label} (Arabic) must be at least ${min} characters`),
});
const partialLocalized = (label, min = 2) => zod_1.z
    .object({
    en: zod_1.z
        .string()
        .trim()
        .min(min, `${label} (English) is too short`)
        .optional(),
    ar: zod_1.z
        .string()
        .trim()
        .min(min, `${label} (Arabic) is too short`)
        .optional(),
})
    .optional();
const statusEnum = zod_1.z.enum(["active", "inactive"]);
/* ---------- section (title / highlightText / subTitle) ---------- */
exports.createSectionSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
});
exports.updateSectionSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
});
/* ---------- item ---------- */
// "What's Included" line
const includeSchema = zod_1.z.object({
    label: localized("Included item"),
});
const includesSchema = zod_1.z
    .array(includeSchema)
    .max(exports.MAX_INCLUDES, `Maximum ${exports.MAX_INCLUDES} included items allowed`);
// Strategy card. `img` is only the already-saved URL (kept on update);
// new images arrive as files named strategyImg0, strategyImg1, ...
const strategySchema = zod_1.z.object({
    name: localized("Strategy name"),
    img: zod_1.z.string().optional(),
});
const strategiesSchema = zod_1.z
    .array(strategySchema)
    .max(exports.MAX_STRATEGIES, `Maximum ${exports.MAX_STRATEGIES} strategy cards allowed`);
exports.aiTrasformationSchema = zod_1.z.object({
    // Section 1
    title: localized("Title"),
    subTitle: localized("Subtitle"),
    name: localized("Name"),
    desc: localized("Description"),
    includes: includesSchema.optional(),
    img: zod_1.z.string().optional(),
    // Section 2
    strategyTitle: localized("Strategy title"),
    highlightText: localized("Highlight text", 1),
    strategySubTitle: localized("Strategy subtitle"),
    strategies: strategiesSchema.optional(),
    status: statusEnum.optional(),
});
exports.aiTrasformationUpdateSchema = zod_1.z.object({
    // Section 1
    title: partialLocalized("Title"),
    subTitle: partialLocalized("Subtitle"),
    name: partialLocalized("Name"),
    desc: partialLocalized("Description"),
    // When sent, the full list replaces the old one
    includes: includesSchema.optional(),
    img: zod_1.z.string().optional(),
    // Section 2
    strategyTitle: partialLocalized("Strategy title"),
    highlightText: partialLocalized("Highlight text", 1),
    strategySubTitle: partialLocalized("Strategy subtitle"),
    // When sent, the full list replaces the old one
    strategies: strategiesSchema.optional(),
    status: statusEnum.optional(),
});
