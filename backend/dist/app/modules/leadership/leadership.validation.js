"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateLeaderSchema = exports.addLeaderSchema = exports.leadershipUpdateSchema = exports.leadershipSchema = void 0;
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
// ---------- Section ----------
exports.leadershipSchema = zod_1.z.object({
    badge: localized("Badge"),
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
});
exports.leadershipUpdateSchema = zod_1.z.object({
    badge: partialLocalized("Badge"),
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
});
// ---------- Single leader ----------
exports.addLeaderSchema = zod_1.z.object({
    designation: localized("Designation"),
    name: localized("Name"),
    shortDesc: localized("Short description"),
    status: statusEnum.optional(),
    img: zod_1.z.string().optional(),
});
exports.updateLeaderSchema = zod_1.z.object({
    designation: partialLocalized("Designation"),
    name: partialLocalized("Name"),
    shortDesc: partialLocalized("Short description"),
    status: statusEnum.optional(),
    img: zod_1.z.string().optional(),
});
