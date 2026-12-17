// one entry per page: each has <name>Title, <name>SubTitle and <name>BgImage
export const SECTIONS = [
  "about",
  "portfolio",
  "portfolioDetails",
  "aiTrasformation",
  "aiTrasformationDetails",
  "industries",
  "industriesDetails",
  "services",
  "servicesDetails",
  "product",
  "productDetails",
  "news",
  "newsDetails",
  "career",
  "contact",
  "award",
  "testimonials",
  "ourTeam",
  "faq",
  "privacy",
  "terms",
] as const;

export const LANGS = ["en", "ar"] as const;
export type Lang = (typeof LANGS)[number];

export const TEXT_FIELDS = SECTIONS.flatMap((s) => [
  `${s}Title`,
  `${s}SubTitle`,
]);
export const IMAGE_FIELDS = SECTIONS.map((s) => `${s}BgImage`);
export const ALL_FIELDS = [...TEXT_FIELDS, ...IMAGE_FIELDS];

// multipart file field "aboutBgImage[en]" is saved to path "aboutBgImage.en"
export const IMAGE_UPLOADS = IMAGE_FIELDS.flatMap((f) =>
  LANGS.map((lang) => ({ name: `${f}[${lang}]`, path: `${f}.${lang}` })),
);
