"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IMAGE_UPLOADS = exports.ALL_FIELDS = exports.IMAGE_FIELDS = exports.TEXT_FIELDS = exports.LANGS = exports.SECTIONS = void 0;
// one entry per page: each has <name>Title, <name>SubTitle and <name>BgImage
exports.SECTIONS = [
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
];
exports.LANGS = ["en", "ar"];
exports.TEXT_FIELDS = exports.SECTIONS.flatMap((s) => [
    `${s}Title`,
    `${s}SubTitle`,
]);
exports.IMAGE_FIELDS = exports.SECTIONS.map((s) => `${s}BgImage`);
exports.ALL_FIELDS = [...exports.TEXT_FIELDS, ...exports.IMAGE_FIELDS];
// multipart file field "aboutBgImage[en]" is saved to path "aboutBgImage.en"
exports.IMAGE_UPLOADS = exports.IMAGE_FIELDS.flatMap((f) => exports.LANGS.map((lang) => ({ name: `${f}[${lang}]`, path: `${f}.${lang}` })));
