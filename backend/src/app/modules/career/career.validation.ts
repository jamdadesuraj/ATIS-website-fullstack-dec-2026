import { z } from "zod";

const localized = (label: string, min = 1) =>
  z.object({
    en: z
      .string()
      .trim()
      .min(min, `${label} (English) must be at least ${min} character(s)`),
    ar: z
      .string()
      .trim()
      .min(min, `${label} (Arabic) must be at least ${min} character(s)`),
  });

/* ------------------------------- Section ------------------------------- */

export const careerListSchema = z.object({
  title: localized("Title", 2),
  highlightText: localized("Highlight text", 2),
  subTitle: localized("Subtitle", 2),
});

export const updateCareerListSchema = z.object({
  title: localized("Title", 2).partial().optional(),
  highlightText: localized("Highlight text", 2).partial().optional(),
  subTitle: localized("Subtitle", 2).partial().optional(),
});

/* --------------------------------- Job --------------------------------- */

const jobText = <T extends z.ZodTypeAny>(make: (label: string) => T) => ({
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

const labelList = (label: string) =>
  z
    .array(z.object({ lable: localized(label) }))
    .min(1, `At least one ${label.toLowerCase()} is required`);

const status = z.enum(["active", "inactive"]);

export const careerSchema = z.object({
  ...jobText((label) => localized(label)),
  Skills: labelList("Skill"),
  whatWeOffer: labelList("Offer"),
  img: z.string().trim().optional(),
  status: status.default("active"),
});

export const updateCareerSchema = z.object({
  ...jobText((label) => localized(label).partial().optional()),
  // if sent, the whole array is replaced
  Skills: labelList("Skill").optional(),
  whatWeOffer: labelList("Offer").optional(),
  img: z.string().trim().optional(), // "" removes the image
  status: status.optional(),
});
