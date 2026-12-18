"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.blogUpdateSchema = exports.blogSchema = exports.blogListUpdateSchema = exports.blogListSchema = void 0;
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
exports.blogListSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
});
exports.blogListUpdateSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
});
// ---------- One blog post ----------
exports.blogSchema = zod_1.z.object({
    category: localized("Category"),
    title: localized("Title"),
    shortDesc: localized("Short description"),
    desc: localized("Description"),
    readTime: localized("Read time", 1),
    author: localized("Author"),
    blockquote: localized("Blockquote"),
    status: statusEnum.optional(),
});
exports.blogUpdateSchema = zod_1.z.object({
    category: partialLocalized("Category"),
    title: partialLocalized("Title"),
    shortDesc: partialLocalized("Short description"),
    desc: partialLocalized("Description"),
    readTime: partialLocalized("Read time", 1),
    author: partialLocalized("Author"),
    blockquote: partialLocalized("Blockquote"),
    status: statusEnum.optional(),
    img: zod_1.z.string().optional(),
});
