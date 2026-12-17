import { Document } from "mongoose";

export const MAX_IMAGES = 10;

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ISpecifications {
  label: ILocalizedText;
  value: ILocalizedText;
}

export interface IProduct extends Document {
  images: string[];
  category: ILocalizedText;
  productName: ILocalizedText;
  shortDesc: ILocalizedText;
  specifications: ISpecifications[];
  desc?: ILocalizedText;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProducts extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  product: IProduct[];
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
