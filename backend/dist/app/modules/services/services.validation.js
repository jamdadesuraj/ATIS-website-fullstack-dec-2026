"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateServiceSchema = exports.serviceSchema = exports.updateSectionSchema = exports.createSectionSchema = void 0;
const zod_1 = require("zod");
const services_interface_1 = require("./services.interface");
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
const partialLocalized = (label, min = 2) => localized(label, min).partial().optional();
// form-data sends booleans as strings
const toBoolean = (v) => {
    if (v === "true")
        return true;
    if (v === "false")
        return false;
    return v === "" ? undefined : v;
};
/* ---------- section (title / highlightText / subTitle) ---------- */
exports.createSectionSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text", 1),
    subTitle: localized("Subtitle"),
});
exports.updateSectionSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    highlightText: partialLocalized("Highlight text", 1),
    subTitle: partialLocalized("Subtitle"),
    isDeleted: zod_1.z.preprocess(toBoolean, zod_1.z.boolean().optional()),
});
/* ---------- service item ---------- */
const includeItem = zod_1.z.object({
    label: localized("Include label", 1),
});
// img = existing image URL to keep. Leave it out to use a newly uploaded file
const strategyItem = zod_1.z.object({
    title: localized("Strategy title"),
    img: zod_1.z.string().optional(),
});
const strategyList = zod_1.z
    .array(strategyItem)
    .max(services_interface_1.MAX_IMAGES, `At most ${services_interface_1.MAX_IMAGES} strategy items are allowed`);
exports.serviceSchema = zod_1.z.object({
    img: zod_1.z.string().min(1, "Main image is required"),
    serviceName: localized("Service name"),
    subTitle: localized("Subtitle"),
    shortDesc: localized("Short description"),
    desc: localized("Description", 1).optional(),
    includes: zod_1.z.array(includeItem).default([]),
    StrategyTitle: localized("Strategy title"),
    StrategySubTitle: localized("Strategy subtitle"),
    Strategy: strategyList.default([]),
});
exports.updateServiceSchema = zod_1.z.object({
    serviceName: partialLocalized("Service name"),
    subTitle: partialLocalized("Subtitle"),
    shortDesc: partialLocalized("Short description"),
    desc: partialLocalized("Description", 1),
    StrategyTitle: partialLocalized("Strategy title"),
    StrategySubTitle: partialLocalized("Strategy subtitle"),
    // arrays are replaced as a whole, so every item must be complete
    includes: zod_1.z.array(includeItem).optional(),
    Strategy: strategyList.optional(),
    isDeleted: zod_1.z.preprocess(toBoolean, zod_1.z.boolean().optional()),
});
