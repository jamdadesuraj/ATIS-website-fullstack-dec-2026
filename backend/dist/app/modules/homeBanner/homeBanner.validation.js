"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.homeBannerUpdateSchema = exports.homeBannerSchema = void 0;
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
// e.g. { value: "500+", label: { en: "Software Developed", ar: "..." } }
const counterSchema = zod_1.z.object({
    value: zod_1.z.string().trim().min(1, "Counter value is required"),
    label: localized("Counter label"),
});
const countersSchema = zod_1.z
    .array(counterSchema)
    .max(4, "Maximum 4 counters allowed");
exports.homeBannerSchema = zod_1.z.object({
    subTitle: localized("Subtitle"),
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    shortDesc: localized("Short description"),
    slidingText: localized("Sliding text"),
    counters: countersSchema.optional(),
    bgVideo: zod_1.z.string().optional(),
    bannerVideo: zod_1.z.string().optional(),
    status: statusEnum.optional(),
});
exports.homeBannerUpdateSchema = zod_1.z.object({
    subTitle: partialLocalized("Subtitle"),
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    shortDesc: partialLocalized("Short description"),
    slidingText: partialLocalized("Sliding text"),
    // When sent, the full counters list replaces the old one
    counters: countersSchema.optional(),
    bgVideo: zod_1.z.string().optional(),
    bannerVideo: zod_1.z.string().optional(),
    status: statusEnum.optional(),
});
