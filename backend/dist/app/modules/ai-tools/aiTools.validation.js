"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateToolSchema = exports.addToolsSchema = exports.aiToolsUpdateSchema = exports.aiToolsSchema = void 0;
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
// Logos arrive as files; statuses (optional) match them by index
// e.g. toolStatuses = ["active", "inactive", "active"]
const toolStatusesSchema = zod_1.z.array(statusEnum).max(30).optional();
exports.aiToolsSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
    toolStatuses: toolStatusesSchema,
});
exports.aiToolsUpdateSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
});
exports.addToolsSchema = zod_1.z.object({
    toolStatuses: toolStatusesSchema,
});
exports.updateToolSchema = zod_1.z.object({
    status: statusEnum.optional(),
    logo: zod_1.z.string().optional(),
});
