import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ICounter extends Document {
  ProjectsDelivered: ILocalizedText;
  YearsExperience: ILocalizedText;
  ClientRetention: ILocalizedText;
  Happycustomers: ILocalizedText;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
