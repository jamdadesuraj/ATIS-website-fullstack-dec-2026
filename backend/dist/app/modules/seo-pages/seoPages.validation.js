"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SEOPagesSchema = void 0;
const zod_1 = require("zod");
const seoPages_constants_1 = require("./seoPages.constants");
const localized = zod_1.z
    .object({
    en: zod_1.z.string().trim().optional(),
    ar: zod_1.z.string().trim().optional(),
})
    .optional();
// form-data sends booleans as strings
const toBoolean = (v) => {
    if (v === "true")
        return true;
    if (v === "false")
        return false;
    return v === "" ? undefined : v;
};
// images are not listed: they can only be set by uploading a file
exports.SEOPagesSchema = zod_1.z.object(Object.assign(Object.assign({}, Object.fromEntries(seoPages_constants_1.TEXT_FIELDS.map((f) => [f, localized]))), { isDeleted: zod_1.z.preprocess(toBoolean, zod_1.z.boolean().optional()) }));
