import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IImages {
  img?: string;
  status: "active" | "inactive";
}

export interface IWorkCulture extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  imgList: IImages[];
  createdAt: Date;
  updatedAt: Date;
}
