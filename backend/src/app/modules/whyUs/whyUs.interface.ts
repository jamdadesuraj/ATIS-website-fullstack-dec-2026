import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IFeature {
  icon: string;
  title: ILocalizedText;
  desc: ILocalizedText;
}

export interface IWhyChooseUs extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  features: IFeature[];
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
