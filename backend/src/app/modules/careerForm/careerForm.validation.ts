import { z } from "zod";
import { NOTICE_PERIODS } from "./careerForm.interface";

const emptyToUndefined = (v: unknown) =>
  typeof v === "string" && !v.trim() ? undefined : v;

const optionalText = (schema: z.ZodString) =>
  z.preprocess(emptyToUndefined, schema.optional());

// accepts "linkedin.com/in/name" as well as a full URL
const optionalUrl = (label: string) =>
  z.preprocess(
    (v) => {
      const value = emptyToUndefined(v);
      if (typeof value !== "string") return value;
      const url = value.trim();
      return /^https?:\/\//i.test(url) ? url : `https://${url}`;
    },
    z.string().url(`${label} must be a valid URL`).optional(),
  );

const ctc = z
  .string()
  .trim()
  .regex(/^\d+(\.\d+)?$/, "CTC must be a number in LPA");

export const applicationSchema = z.object({
  jobTitle: z.string().regex(/^[a-f\d]{24}$/i, "Invalid job id"),
  fullName: z.string().trim().min(2, "Full name is required"),
  emailAddress: z.string().trim().toLowerCase().email("Invalid email"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{7,20}$/, "Invalid phone number"),
  currentLocation: z.string().trim().min(2, "Current location is required"),
  totalExperience: z.string().trim().min(1, "Total experience is required"),
  currentCTC: optionalText(ctc),
  expectedCTC: optionalText(ctc),
  noticPeriod: z.enum(NOTICE_PERIODS),
  linkdin: optionalUrl("LinkedIn profile"),
  portfolio: optionalUrl("Portfolio"),
  message: optionalText(z.string().trim().max(2000)),
  // consent checkbox: checked here, not stored
  agree: z.union([z.literal("true"), z.literal(true)]),
});
