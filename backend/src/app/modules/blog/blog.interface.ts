import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IBlogs {
  category: ILocalizedText;
  title: ILocalizedText;
  shortDesc: ILocalizedText;
  desc: ILocalizedText;
  readTime: ILocalizedText;
  author: ILocalizedText;
  blockquote: ILocalizedText;
  img?: string;
  status: "active" | "inactive";
}

export interface IBlogList extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  blogList: IBlogs[];
  createdAt: Date;
  updatedAt: Date;
}
