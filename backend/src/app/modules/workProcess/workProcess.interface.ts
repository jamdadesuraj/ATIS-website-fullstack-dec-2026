import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IProcess {
  icon?: string;
  title: ILocalizedText;
  subTitle: ILocalizedText;
  status: "active" | "inactive";
}

export interface IWorkProcess extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  processList: IProcess[];
  createdAt: Date;
  updatedAt: Date;
}
