"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.introVideoUpdateSchema = exports.introVideoSchema = void 0;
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
// e.g. { title: { en: "We build apps", ar: "..." } }
const textItemSchema = zod_1.z.object({
    title: localized("Title"),
});
const textListSchema = zod_1.z
    .array(textItemSchema)
    .min(1, "At least one title is required")
    .max(10, "Maximum 10 titles allowed");
exports.introVideoSchema = zod_1.z.object({
    text: textListSchema,
    bgVideo: zod_1.z.string().optional(),
});
exports.introVideoUpdateSchema = zod_1.z.object({
    // When sent, the full titles list replaces the old one
    text: textListSchema.optional(),
    bgVideo: zod_1.z.string().optional(),
});
