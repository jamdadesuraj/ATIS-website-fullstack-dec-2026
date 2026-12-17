import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IReviews {
  img?: string;
  name: ILocalizedText;
  designation: ILocalizedText;
  desc: ILocalizedText;
  starRating: number;
  status: "active" | "inactive";
}

export interface ITestimonials extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  reviewList: IReviews[];
  createdAt: Date;
  updatedAt: Date;
}
