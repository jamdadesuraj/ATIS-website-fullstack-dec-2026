import { Document } from "mongoose";

export const MAX_IMAGES = 10;

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IIncludes {
  label: ILocalizedText;
}
export interface IStrategy {
  title: ILocalizedText;
  img: string;
}

export interface IService extends Document {
  img: string;
  serviceName: ILocalizedText;
  subTitle: ILocalizedText;
  shortDesc: ILocalizedText;
  desc?: ILocalizedText;
  includes: IIncludes[];
  StrategyTitle: ILocalizedText;
  StrategySubTitle: ILocalizedText;
  Strategy: IStrategy[];
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IServices extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  service: IService[];
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
