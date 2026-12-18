"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.applicationSchema = void 0;
const zod_1 = require("zod");
const careerForm_interface_1 = require("./careerForm.interface");
const emptyToUndefined = (v) => typeof v === "string" && !v.trim() ? undefined : v;
const optionalText = (schema) => zod_1.z.preprocess(emptyToUndefined, schema.optional());
// accepts "linkedin.com/in/name" as well as a full URL
const optionalUrl = (label) => zod_1.z.preprocess((v) => {
    const value = emptyToUndefined(v);
    if (typeof value !== "string")
        return value;
    const url = value.trim();
    return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}, zod_1.z.string().url(`${label} must be a valid URL`).optional());
const ctc = zod_1.z
    .string()
    .trim()
    .regex(/^\d+(\.\d+)?$/, "CTC must be a number in LPA");
exports.applicationSchema = zod_1.z.object({
    jobTitle: zod_1.z.string().regex(/^[a-f\d]{24}$/i, "Invalid job id"),
    fullName: zod_1.z.string().trim().min(2, "Full name is required"),
    emailAddress: zod_1.z.string().trim().toLowerCase().email("Invalid email"),
    phone: zod_1.z
        .string()
        .trim()
        .regex(/^\+?[\d\s-]{7,20}$/, "Invalid phone number"),
    currentLocation: zod_1.z.string().trim().min(2, "Current location is required"),
    totalExperience: zod_1.z.string().trim().min(1, "Total experience is required"),
    currentCTC: optionalText(ctc),
    expectedCTC: optionalText(ctc),
    noticPeriod: zod_1.z.enum(careerForm_interface_1.NOTICE_PERIODS),
    linkdin: optionalUrl("LinkedIn profile"),
    portfolio: optionalUrl("Portfolio"),
    message: optionalText(zod_1.z.string().trim().max(2000)),
    // consent checkbox: checked here, not stored
    agree: zod_1.z.union([zod_1.z.literal("true"), zod_1.z.literal(true)]),
});
