import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ICounter {
  value: string;
  label: ILocalizedText;
}

export interface IHomeBanner extends Document {
  subTitle: ILocalizedText;
  title: ILocalizedText;
  highlightText: ILocalizedText;
  shortDesc: ILocalizedText;
  slidingText: ILocalizedText;
  counters: ICounter[];
  bgVideo?: string;
  bannerVideo?: string;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}
