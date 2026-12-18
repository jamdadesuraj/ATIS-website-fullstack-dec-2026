"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateImageSchema = exports.addImagesSchema = exports.workCultureUpdateSchema = exports.workCultureSchema = void 0;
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
// Images arrive as files; statuses (optional) match them by index
// e.g. imgStatuses = ["active", "inactive", "active"]
const imgStatusesSchema = zod_1.z.array(statusEnum).max(30).optional();
exports.workCultureSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
    imgStatuses: imgStatusesSchema,
});
exports.workCultureUpdateSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
});
exports.addImagesSchema = zod_1.z.object({
    imgStatuses: imgStatusesSchema,
});
exports.updateImageSchema = zod_1.z.object({
    status: statusEnum.optional(),
    img: zod_1.z.string().optional(),
});
