"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCounterSchema = exports.counterSchema = void 0;
const zod_1 = require("zod");
const localized = (label) => zod_1.z.object({
    en: zod_1.z.string().trim().min(1, `${label} (English) is required`),
    ar: zod_1.z.string().trim().min(1, `${label} (Arabic) is required`),
});
const partialLocalized = (label) => localized(label).partial().optional();
exports.counterSchema = zod_1.z.object({
    ProjectsDelivered: localized("Projects delivered"),
    YearsExperience: localized("Years experience"),
    ClientRetention: localized("Client retention"),
    Happycustomers: localized("Happy customers"),
    isDeleted: zod_1.z.boolean().optional(),
});
exports.updateCounterSchema = zod_1.z.object({
    ProjectsDelivered: partialLocalized("Projects delivered"),
    YearsExperience: partialLocalized("Years experience"),
    ClientRetention: partialLocalized("Client retention"),
    Happycustomers: partialLocalized("Happy customers"),
    isDeleted: zod_1.z.boolean().optional(),
});
