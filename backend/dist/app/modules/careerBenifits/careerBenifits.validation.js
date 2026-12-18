"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCareerBenefitsSchema = exports.careerBenefitsSchema = void 0;
const zod_1 = require("zod");
const localized = (label) => zod_1.z.object({
    en: zod_1.z
        .string()
        .trim()
        .min(2, `${label} (English) must be at least 2 characters`),
    ar: zod_1.z
        .string()
        .trim()
        .min(2, `${label} (Arabic) must be at least 2 characters`),
});
const partialLocalized = (label) => localized(label).partial().optional();
const featureSchema = zod_1.z.object({
    icon: zod_1.z.string().trim().optional(),
    title: localized("Feature title"),
    subTitle: localized("Feature subtitle"),
    status: zod_1.z.enum(["active", "inactive"]).default("active"),
});
const featuresListSchema = zod_1.z
    .array(featureSchema)
    .min(1, "At least one feature is required");
exports.careerBenefitsSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text"),
    subTitle: localized("Subtitle"),
    featuresList: featuresListSchema,
});
exports.updateCareerBenefitsSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text"),
    subTitle: partialLocalized("Subtitle"),
    // if sent, the whole list is replaced (each item must be complete)
    featuresList: featuresListSchema.optional(),
});
