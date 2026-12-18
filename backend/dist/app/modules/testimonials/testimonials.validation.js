"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateReviewSchema = exports.addReviewSchema = exports.testimonialsUpdateSchema = exports.testimonialsSchema = void 0;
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
const partialLocalized = (label, min = 2) => localized(label, min).partial().optional();
const statusEnum = zod_1.z.enum(["active", "inactive"]);
// multipart/form-data sends numbers as strings -> coerce, then range-check
const starRating = zod_1.z.coerce
    .number()
    .int("Star rating must be a whole number")
    .min(1, "Star rating must be at least 1")
    .max(5, "Star rating cannot be more than 5");
// ---------- Section ----------
exports.testimonialsSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
});
exports.testimonialsUpdateSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
});
// ---------- Single review ----------
exports.addReviewSchema = zod_1.z.object({
    name: localized("Name"),
    designation: localized("Designation"),
    desc: localized("Review", 5),
    starRating,
    status: statusEnum.optional(),
    img: zod_1.z.string().optional(),
});
exports.updateReviewSchema = zod_1.z.object({
    name: partialLocalized("Name"),
    designation: partialLocalized("Designation"),
    desc: partialLocalized("Review", 5),
    starRating: starRating.optional(),
    status: statusEnum.optional(),
    img: zod_1.z.string().optional(),
});
