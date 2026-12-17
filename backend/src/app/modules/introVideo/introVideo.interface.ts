import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IText {
  title: ILocalizedText;
}

export interface IIntroVideo extends Document {
  text: IText[];
  bgVideo?: string;
  createdAt: Date;
  updatedAt: Date;
}
