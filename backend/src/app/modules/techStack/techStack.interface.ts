import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ITechCat {
  logo?: string;
  title: ILocalizedText;
  subTitle: ILocalizedText;
  status: "active" | "inactive";
}

export interface ITechStack extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  category: ITechCat[];
  createdAt: Date;
  updatedAt: Date;
}
