"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateMemberSchema = exports.addMemberSchema = exports.teamUpdateSchema = exports.teamSchema = void 0;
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
exports.teamSchema = zod_1.z.object({
    badge: localized("Badge"),
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
});
exports.teamUpdateSchema = zod_1.z.object({
    badge: partialLocalized("Badge"),
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
});
// ---------- Single member ----------
exports.addMemberSchema = zod_1.z.object({
    designation: localized("Designation"),
    name: localized("Name"),
    status: statusEnum.optional(),
    img: zod_1.z.string().optional(),
});
exports.updateMemberSchema = zod_1.z.object({
    designation: partialLocalized("Designation"),
    name: partialLocalized("Name"),
    status: statusEnum.optional(),
    img: zod_1.z.string().optional(),
});
