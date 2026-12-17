import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IClients {
  logo?: string;
  status: "active" | "inactive";
}

export interface IOurClients extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  clientList: IClients[];
  createdAt: Date;
  updatedAt: Date;
}
