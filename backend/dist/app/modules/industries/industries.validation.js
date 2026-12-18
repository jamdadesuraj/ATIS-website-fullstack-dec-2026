"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateIndustrySchema = exports.industrySchema = exports.updateSectionSchema = exports.createSectionSchema = void 0;
const zod_1 = require("zod");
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
const optionalLocalized = (label, min = 2) => localized(label, min).optional();
const partialLocalized = (label, min = 2) => localized(label, min).partial().optional();
// form-data sends booleans as strings
const toBoolean = (v) => {
    if (v === "true")
        return true;
    if (v === "false")
        return false;
    return v === "" ? undefined : v;
};
/* ---------- section (title / highlightText / subTitle) ---------- */
exports.createSectionSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Sub-title"),
});
exports.updateSectionSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Sub-title"),
    isDeleted: zod_1.z.preprocess(toBoolean, zod_1.z.boolean().optional()),
});
/* ---------- industry item ---------- */
const labelRow = zod_1.z.object({
    label: localized("Label", 1),
});
const counterRow = zod_1.z.object({
    label: localized("Counter label", 1),
    value: localized("Counter value", 1),
});
exports.industrySchema = zod_1.z.object({
    img: zod_1.z.string().min(1, "Image is required"),
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Sub-title"),
    shortDesc: localized("Short description"),
    challengesTitle: localized("Challenges title"),
    whyTitle: localized("Why title"),
    challenges: zod_1.z.array(labelRow).default([]),
    Why: zod_1.z.array(labelRow).default([]),
    counter: zod_1.z.array(counterRow).default([]),
    desc: optionalLocalized("Description", 1),
});
exports.updateIndustrySchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Sub-title"),
    shortDesc: partialLocalized("Short description"),
    challengesTitle: partialLocalized("Challenges title"),
    whyTitle: partialLocalized("Why title"),
    desc: partialLocalized("Description", 1),
    // arrays are replaced as a whole, so every item must be complete
    challenges: zod_1.z.array(labelRow).optional(),
    Why: zod_1.z.array(labelRow).optional(),
    counter: zod_1.z.array(counterRow).optional(),
    isDeleted: zod_1.z.preprocess(toBoolean, zod_1.z.boolean().optional()),
});
