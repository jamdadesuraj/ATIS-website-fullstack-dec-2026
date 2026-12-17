import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IAwardsList {
  yr: ILocalizedText;
  title: ILocalizedText;
  subTitle: ILocalizedText;
  status: "active" | "inactive";
}

export interface IAwards extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  awardsList: IAwardsList[];
  createdAt: Date;
  updatedAt: Date;
}
