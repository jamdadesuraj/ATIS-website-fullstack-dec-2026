"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCareerSchema = exports.careerSchema = exports.updateCareerListSchema = exports.careerListSchema = void 0;
const zod_1 = require("zod");
const localized = (label, min = 1) => zod_1.z.object({
    en: zod_1.z
        .string()
        .trim()
        .min(min, `${label} (English) must be at least ${min} character(s)`),
    ar: zod_1.z
        .string()
        .trim()
        .min(min, `${label} (Arabic) must be at least ${min} character(s)`),
});
/* ------------------------------- Section ------------------------------- */
exports.careerListSchema = zod_1.z.object({
    title: localized("Title", 2),
    highlightText: localized("Highlight text", 2),
    subTitle: localized("Subtitle", 2),
});
exports.updateCareerListSchema = zod_1.z.object({
    title: localized("Title", 2).partial().optional(),
    highlightText: localized("Highlight text", 2).partial().optional(),
    subTitle: localized("Subtitle", 2).partial().optional(),
});
/* --------------------------------- Job --------------------------------- */
const jobText = (make) => ({
    category: make("Category"),
    jobTitle: make("Job title"),
    shortDesc: make("Short description"),
    location: make("Location"),
    jobType: make("Job type"),
    experience: make("Experience"),
    salaryRange: make("Salary range"),
    openings: make("Openings"),
    role: make("Role"),
    responsibilities: make("Responsibilities"),
    requirements: make("Requirements"),
});
const labelList = (label) => zod_1.z
    .array(zod_1.z.object({ lable: localized(label) }))
    .min(1, `At least one ${label.toLowerCase()} is required`);
const status = zod_1.z.enum(["active", "inactive"]);
exports.careerSchema = zod_1.z.object(Object.assign(Object.assign({}, jobText((label) => localized(label))), { Skills: labelList("Skill"), whatWeOffer: labelList("Offer"), img: zod_1.z.string().trim().optional(), status: status.default("active") }));
exports.updateCareerSchema = zod_1.z.object(Object.assign(Object.assign({}, jobText((label) => localized(label).partial().optional())), { 
    // if sent, the whole array is replaced
    Skills: labelList("Skill").optional(), whatWeOffer: labelList("Offer").optional(), img: zod_1.z.string().trim().optional(), status: status.optional() }));
