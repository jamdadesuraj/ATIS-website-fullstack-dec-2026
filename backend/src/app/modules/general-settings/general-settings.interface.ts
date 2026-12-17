import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IGeneralSettings extends Document {
  logo?: string;
  favicon?: string;

  mobileNo?: string;
  alternateMobileNo?: string;
  whatsappNo?: string;

  mail?: string;
  alternateEmail?: string;

  headOfficeAddress?: ILocalizedText;
  branchOfficeAddress?: ILocalizedText;
  headOfficeIframe?: string;
  branchOfficeIframe?: string;

  workingHrs?: ILocalizedText;
  slidingText?: ILocalizedText;
  aboutIntroVideo?: string;

  facebook?: string;
  instagram?: string;
  linkedin?: string;
  twitter?: string;
  youtube?: string;
  whatsApp?: string;

  footerDesc?: ILocalizedText;
  footerCopyrights?: ILocalizedText;

  createdAt: Date;
  updatedAt: Date;
}
