import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IFeatures {
  icon?: string;
  title: ILocalizedText;
  subTitle: ILocalizedText;
  status: "active" | "inactive";
}

export interface ICareerBenifits extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  featuresList: IFeatures[];
  createdAt: Date;
  updatedAt: Date;
}
