import { z } from "zod";

// optional Mongo ObjectId: "" / null / undefined -> not stored
const optionalObjectId = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, `Invalid ${label} id`)
    .optional()
    .or(z.literal("").transform(() => undefined))
    .or(z.null().transform(() => undefined));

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
  services: optionalObjectId("service"),
  products: optionalObjectId("product"),
  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters")
    .max(2000),
});
