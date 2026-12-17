import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ISkills {
  lable: ILocalizedText;
}
export interface Ioffer {
  lable: ILocalizedText;
}

export interface Icareer {
  category: ILocalizedText;
  jobTitle: ILocalizedText;
  shortDesc: ILocalizedText;
  location: ILocalizedText;
  jobType: ILocalizedText;
  experience: ILocalizedText;
  salaryRange: ILocalizedText;
  openings: ILocalizedText;
  role: ILocalizedText;
  responsibilities: ILocalizedText;
  requirements: ILocalizedText;
  Skills: ISkills[];
  whatWeOffer: Ioffer[];
  img?: string;
  status: "active" | "inactive";
}

export interface ICareerList extends Document {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  careerList: Icareer[];
  createdAt: Date;
  updatedAt: Date;
}
