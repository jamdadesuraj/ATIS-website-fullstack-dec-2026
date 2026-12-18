"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactSchema = exports.SUBJECTS = void 0;
const zod_1 = require("zod");
// Allowed subject keys. Keep in sync with the SUBJECTS list in the website form.
exports.SUBJECTS = [
    "general-enquiry",
    "product-enquiry",
    "service-enquiry",
    "quotation",
    "support",
    "partnership",
    "other",
];
exports.contactSchema = zod_1.z.object({
    fullName: zod_1.z
        .string()
        .trim()
        .min(2, "Full name must be at least 2 characters")
        .max(100),
    emailAddress: zod_1.z
        .string()
        .trim()
        .toLowerCase()
        .email("Enter a valid email address")
        .max(150),
    // digits, spaces, +, -, parentheses (works for UAE numbers like +971 50 123 4567)
    phone: zod_1.z
        .string()
        .trim()
        .regex(/^[+()\d\s-]{6,25}$/, "Enter a valid phone number"),
    // optional: "" / null / undefined -> not stored
    subject: zod_1.z
        .enum(exports.SUBJECTS, { message: "Invalid subject" })
        .optional()
        .or(zod_1.z.literal("").transform(() => undefined))
        .or(zod_1.z.null().transform(() => undefined)),
    message: zod_1.z
        .string()
        .trim()
        .min(5, "Message must be at least 5 characters")
        .max(2000),
});
