"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAwardSchema = exports.addAwardSchema = exports.awardsUpdateSchema = exports.awardsSchema = void 0;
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
// ---------- Single award ----------
const awardItemSchema = zod_1.z.object({
    yr: localized("Year", 1),
    title: localized("Award title"),
    subTitle: localized("Award subtitle"),
    status: statusEnum.optional(),
});
// ---------- Section ----------
exports.awardsSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
    // optional: awards can also be added one by one later
    awardsList: zod_1.z.array(awardItemSchema).max(100).optional(),
});
exports.awardsUpdateSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
});
exports.addAwardSchema = awardItemSchema;
exports.updateAwardSchema = zod_1.z.object({
    yr: partialLocalized("Year", 1),
    title: partialLocalized("Award title"),
    subTitle: partialLocalized("Award subtitle"),
    status: statusEnum.optional(),
});
