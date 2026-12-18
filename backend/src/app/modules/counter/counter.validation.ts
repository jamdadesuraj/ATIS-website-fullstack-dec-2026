import { z } from "zod";

const localized = (label: string) =>
  z.object({
    en: z.string().trim().min(1, `${label} (English) is required`),
    ar: z.string().trim().min(1, `${label} (Arabic) is required`),
  });

const partialLocalized = (label: string) =>
  localized(label).partial().optional();

export const counterSchema = z.object({
  ProjectsDelivered: localized("Projects delivered"),
  YearsExperience: localized("Years experience"),
  ClientRetention: localized("Client retention"),
  Happycustomers: localized("Happy customers"),
  isDeleted: z.boolean().optional(),
});

export const updateCounterSchema = z.object({
  ProjectsDelivered: partialLocalized("Projects delivered"),
  YearsExperience: partialLocalized("Years experience"),
  ClientRetention: partialLocalized("Client retention"),
  Happycustomers: partialLocalized("Happy customers"),
  isDeleted: z.boolean().optional(),
});
