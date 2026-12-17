import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IHighlight {
  icon: string;
  title: ILocalizedText;
  desc: ILocalizedText;
}

export interface IAboutUs extends Document {
  title: ILocalizedText;
  subTitle: ILocalizedText;
  highlightsTitle: ILocalizedText;
  shortDesc: ILocalizedText;
  img?: string;
  highlights: IHighlight[];
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
