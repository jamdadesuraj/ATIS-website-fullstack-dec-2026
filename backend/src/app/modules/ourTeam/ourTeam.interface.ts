import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ITeamList {
  img?: string;
  designation: ILocalizedText;
  name: ILocalizedText;
  status: "active" | "inactive";
}

export interface ITeam extends Document {
  badge: ILocalizedText;
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  ledershipList: ITeamList[];
  createdAt: Date;
  updatedAt: Date;
}
