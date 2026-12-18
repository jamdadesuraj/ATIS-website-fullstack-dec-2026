"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryUpdateSchema = exports.categorySchema = exports.techStackUpdateSchema = exports.techStackSchema = void 0;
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
exports.techStackSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
});
exports.techStackUpdateSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
});
// ---------- One technology card ----------
exports.categorySchema = zod_1.z.object({
    title: localized("Name"),
    subTitle: localized("Category label"),
    status: statusEnum.optional(),
});
exports.categoryUpdateSchema = zod_1.z.object({
    title: partialLocalized("Name"),
    subTitle: partialLocalized("Category label"),
    status: statusEnum.optional(),
    logo: zod_1.z.string().optional(),
});
