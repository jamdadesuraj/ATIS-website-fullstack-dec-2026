import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ISEOPages extends Document {
  aboutTitle: ILocalizedText;
  aboutSubTitle: ILocalizedText;
  aboutBgImage: ILocalizedText;

  portfolioTitle: ILocalizedText;
  portfolioSubTitle: ILocalizedText;
  portfolioBgImage: ILocalizedText;

  portfolioDetailsTitle: ILocalizedText;
  portfolioDetailsSubTitle: ILocalizedText;
  portfolioDetailsBgImage: ILocalizedText;

  aiTrasformationTitle: ILocalizedText;
  aiTrasformationSubTitle: ILocalizedText;
  aiTrasformationBgImage: ILocalizedText;

  aiTrasformationDetailsTitle: ILocalizedText;
  aiTrasformationDetailsSubTitle: ILocalizedText;
  aiTrasformationDetailsBgImage: ILocalizedText;

  industriesTitle: ILocalizedText;
  industriesSubTitle: ILocalizedText;
  industriesBgImage: ILocalizedText;

  industriesDetailsTitle: ILocalizedText;
  industriesDetailsSubTitle: ILocalizedText;
  industriesDetailsBgImage: ILocalizedText;

  servicesTitle: ILocalizedText;
  servicesSubTitle: ILocalizedText;
  servicesBgImage: ILocalizedText;

  servicesDetailsTitle: ILocalizedText;
  servicesDetailsSubTitle: ILocalizedText;
  servicesDetailsBgImage: ILocalizedText;

  productTitle: ILocalizedText;
  productSubTitle: ILocalizedText;
  productBgImage: ILocalizedText;

  productDetailsTitle: ILocalizedText;
  productDetailsSubTitle: ILocalizedText;
  productDetailsBgImage: ILocalizedText;

  newsTitle: ILocalizedText;
  newsSubTitle: ILocalizedText;
  newsBgImage: ILocalizedText;

  newsDetailsTitle: ILocalizedText;
  newsDetailsSubTitle: ILocalizedText;
  newsDetailsBgImage: ILocalizedText;

  careerTitle: ILocalizedText;
  careerSubTitle: ILocalizedText;
  careerBgImage: ILocalizedText;

  contactTitle: ILocalizedText;
  contactSubTitle: ILocalizedText;
  contactBgImage: ILocalizedText;

  awardTitle: ILocalizedText;
  awardSubTitle: ILocalizedText;
  awardBgImage: ILocalizedText;

  testimonialsTitle: ILocalizedText;
  testimonialsSubTitle: ILocalizedText;
  testimonialsBgImage: ILocalizedText;

  ourTeamTitle: ILocalizedText;
  ourTeamSubTitle: ILocalizedText;
  ourTeamBgImage: ILocalizedText;

  faqTitle: ILocalizedText;
  faqSubTitle: ILocalizedText;
  faqBgImage: ILocalizedText;

  privacyTitle: ILocalizedText;
  privacySubTitle: ILocalizedText;
  privacyBgImage: ILocalizedText;

  termsTitle: ILocalizedText;
  termsSubTitle: ILocalizedText;
  termsBgImage: ILocalizedText;

  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
