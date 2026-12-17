import { z } from "zod";
import { TEXT_FIELDS } from "./seoPages.constants";

const localized = z
  .object({
    en: z.string().trim().optional(),
    ar: z.string().trim().optional(),
  })
  .optional();

// form-data sends booleans as strings
const toBoolean = (v: unknown) => {
  if (v === "true") return true;
  if (v === "false") return false;
  return v === "" ? undefined : v;
};

// images are not listed: they can only be set by uploading a file
export const SEOPagesSchema = z.object({
  ...Object.fromEntries(TEXT_FIELDS.map((f) => [f, localized])),
  isDeleted: z.preprocess(toBoolean, z.boolean().optional()),
});
