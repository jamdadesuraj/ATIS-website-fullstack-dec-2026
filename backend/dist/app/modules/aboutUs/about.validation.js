"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aboutUsUpdateSchema = exports.aboutUsSchema = void 0;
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
// updates: either language can be sent alone
const partialLocalized = (label) => localized(label).partial().optional();
const highlightSchema = zod_1.z.object({
    icon: zod_1.z.string().trim().min(1, "Highlight icon is required"),
    title: localized("Highlight title"),
    desc: localized("Highlight description"),
});
exports.aboutUsSchema = zod_1.z.object({
    title: localized("Title"),
    subTitle: localized("Subtitle"),
    highlightsTitle: localized("Highlights title"),
    shortDesc: localized("Short description"),
    img: zod_1.z.string().min(1, "Image is required"),
    highlights: zod_1.z.array(highlightSchema).optional(),
    isDeleted: zod_1.z.boolean().optional(),
});
exports.aboutUsUpdateSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    subTitle: partialLocalized("Subtitle"),
    highlightsTitle: partialLocalized("Highlights title"),
    shortDesc: partialLocalized("Short description"),
    img: zod_1.z.string().optional(),
    // arrays are replaced as a whole, so every item must be complete
    highlights: zod_1.z.array(highlightSchema).optional(),
    isDeleted: zod_1.z.boolean().optional(),
});
