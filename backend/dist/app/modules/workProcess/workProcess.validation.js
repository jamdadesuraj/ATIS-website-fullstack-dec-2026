"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateWorkProcessSchema = exports.workProcessSchema = void 0;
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
const processSchema = zod_1.z.object({
    icon: zod_1.z.string().trim().optional(),
    title: localized("Process title"),
    subTitle: localized("Process subtitle"),
    status: zod_1.z.enum(["active", "inactive"]).default("active"),
});
const processListSchema = zod_1.z
    .array(processSchema)
    .min(1, "At least one process is required");
exports.workProcessSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text"),
    subTitle: localized("Subtitle"),
    processList: processListSchema,
});
exports.updateWorkProcessSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text"),
    subTitle: partialLocalized("Subtitle"),
    // if sent, the whole list is replaced (each item must be complete)
    processList: processListSchema.optional(),
});
