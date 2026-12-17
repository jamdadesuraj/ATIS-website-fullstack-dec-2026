import { Document } from "mongoose";

export const MAX_IMAGES = 10;

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IChallenges {
  label: ILocalizedText;
}
export interface IWhy {
  label: ILocalizedText;
}
export interface ICounter {
  label: ILocalizedText;
  value: ILocalizedText;
}

export interface IIndustrie extends Document {
  img: string;
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  shortDesc: ILocalizedText;
  challengesTitle: ILocalizedText;
  whyTitle: ILocalizedText;
  challenges: IChallenges[];
  Why: IWhy[];
  counter: ICounter[];
  desc?: ILocalizedText;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IIndustries extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  industry: IIndustrie[];
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
