"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProductSchema = exports.productSchema = exports.headingSchema = void 0;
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
const partialLocalized = (label, min = 2) => localized(label, min).partial().optional();
// form-data sends booleans as strings
const toBoolean = (v) => {
    if (v === "true")
        return true;
    if (v === "false")
        return false;
    return v === "" ? undefined : v;
};
const row = zod_1.z.object({
    label: localized("Label", 1),
    value: localized("Value", 1),
});
// top section (add + edit)
exports.headingSchema = zod_1.z.object({
    title: localized("Title"),
    highlightText: localized("Highlight text"),
    subTitle: localized("Sub title"),
});
exports.productSchema = zod_1.z.object({
    images: zod_1.z.array(zod_1.z.string()).min(1, "At least one image is required"),
    category: localized("Category"),
    productName: localized("Product name"),
    shortDesc: localized("Short description"),
    specifications: zod_1.z.array(row).default([]),
    desc: localized("Description", 1).optional(),
});
exports.updateProductSchema = zod_1.z.object({
    category: partialLocalized("Category"),
    productName: partialLocalized("Product name"),
    shortDesc: partialLocalized("Short description"),
    desc: partialLocalized("Description", 1),
    // arrays are replaced as a whole, so every item must be complete
    specifications: zod_1.z.array(row).optional(),
    // image URLs to remove from the product
    removeImages: zod_1.z.array(zod_1.z.string()).optional(),
    isDeleted: zod_1.z.preprocess(toBoolean, zod_1.z.boolean().optional()),
});
