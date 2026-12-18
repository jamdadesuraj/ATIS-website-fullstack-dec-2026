import { z } from "zod";

// Allowed subject keys. Keep in sync with the SUBJECTS list in the website form.
export const SUBJECTS = [
  "general-enquiry",
  "product-enquiry",
  "service-enquiry",
  "quotation",
  "support",
  "partnership",
  "other",
] as const;

export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100),
  emailAddress: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address")
    .max(150),
  // digits, spaces, +, -, parentheses (works for UAE numbers like +971 50 123 4567)
  phone: z
    .string()
    .trim()
    .regex(/^[+()\d\s-]{6,25}$/, "Enter a valid phone number"),
  // optional: "" / null / undefined -> not stored
  subject: z
    .enum(SUBJECTS, { message: "Invalid subject" })
    .optional()
    .or(z.literal("").transform(() => undefined))
    .or(z.null().transform(() => undefined)),
  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters")
    .max(2000),
});
