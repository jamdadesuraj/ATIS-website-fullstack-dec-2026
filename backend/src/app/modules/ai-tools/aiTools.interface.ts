import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ITools {
  logo?: string;
  status: "active" | "inactive";
}

export interface IAiTools extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  aiToolList: ITools[];
  createdAt: Date;
  updatedAt: Date;
}
