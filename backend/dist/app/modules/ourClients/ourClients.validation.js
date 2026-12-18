"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateClientSchema = exports.addClientsSchema = exports.ourClientsUpdateSchema = exports.ourClientsSchema = void 0;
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
// e.g. clientStatuses = ["active", "inactive", "active"]
const clientStatusesSchema = zod_1.z.array(statusEnum).max(30).optional();
exports.ourClientsSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
    clientStatuses: clientStatusesSchema,
});
exports.ourClientsUpdateSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
});
exports.addClientsSchema = zod_1.z.object({
    clientStatuses: clientStatusesSchema,
});
exports.updateClientSchema = zod_1.z.object({
    status: statusEnum.optional(),
    logo: zod_1.z.string().optional(),
});
