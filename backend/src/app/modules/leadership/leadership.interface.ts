import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ILedershipList {
  img?: string;
  designation: ILocalizedText;
  name: ILocalizedText;
  shortDesc: ILocalizedText;
  status: "active" | "inactive";
}

export interface ILedership extends Document {
  badge: ILocalizedText;
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  ledershipList: ILedershipList[];
  createdAt: Date;
  updatedAt: Date;
}
