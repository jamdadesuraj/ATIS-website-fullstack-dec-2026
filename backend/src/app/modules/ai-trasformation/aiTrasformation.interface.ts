import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IIncludes {
  label: ILocalizedText;
}

export interface IStrategy {
  name: ILocalizedText;
  img?: string;
}

export interface IAITrasformations extends Document {
  title: ILocalizedText;
  subTitle: ILocalizedText;
  img?: string;
  name: ILocalizedText;
  desc: ILocalizedText;
  includes: IIncludes[];

  // Section 2: "Our AI Strategy Services"
  strategyTitle: ILocalizedText; // "Our AI Strategy"
  highlightText: ILocalizedText; // coloured word: "Services"
  strategySubTitle: ILocalizedText; // "A simple, proven approach..."
  strategies: IStrategy[]; // the 4 cards

  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

export interface IAITrasformation extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  trasformation: IAITrasformations[];
  createdAt: Date;
  updatedAt: Date;
}
