"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.portfolioItemUpdateSchema = exports.portfolioItemSchema = exports.portfolioUpdateSchema = exports.portfolioSchema = void 0;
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
// ---------- Section ----------
exports.portfolioSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
});
exports.portfolioUpdateSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
});
// ---------- One project card ----------
exports.portfolioItemSchema = zod_1.z.object({
    category: localized("Category"),
    projectName: localized("Project name"),
    status: statusEnum.optional(),
});
exports.portfolioItemUpdateSchema = zod_1.z.object({
    category: partialLocalized("Category"),
    projectName: partialLocalized("Project name"),
    status: statusEnum.optional(),
    img: zod_1.z.string().optional(),
});
