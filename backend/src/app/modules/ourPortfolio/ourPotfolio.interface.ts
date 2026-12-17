import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface Iportfolio {
  img?: string;
  category: ILocalizedText;
  projectName: ILocalizedText;
  status: "active" | "inactive";
}

// (was named IAiTools in the pasted file, renamed because this is the portfolio module)
export interface IPortfolioSection extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  portfolioList: Iportfolio[];
  createdAt: Date;
  updatedAt: Date;
}
