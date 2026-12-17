import { Router } from "express";
import { authRouter } from "../modules/auth/auth.routes";

import { generalSettingsRouter } from "../modules/general-settings/general-settings.routes";
import { homeBannerRouter } from "../modules/homeBanner/homeBanner.route";
import { aboutUsRouter } from "../modules/aboutUs/about.route";
import { counterRouter } from "../modules/counter/counter.route";

import { faqRouter } from "../modules/faq/faq.route";

import { privacyPolicyRouter } from "../modules/privacypolicy/privacypolicy.route";
import { termsRouter } from "../modules/terms/terms.route";

import { contactRouter } from "../modules/contacts/contacts.route";

import { productsRouter } from "../modules/products/product.router";
import { seoPagesRouter } from "../modules/seo-pages/seoPages.route";
import { categoriesRouter } from "../modules/categories/categories.route";
import { whyChooseUsRouter } from "../modules/whyUs/whyUs.route";
import { howToOrderRouter } from "../modules/howToOrder/howToOrders.route";
import { enquiryRouter } from "../modules/enquiryForm/enquiryForm.route";
import { adminAuthRouter } from "../modules/admin/adminRoute";
import { aiTrasformationRouter } from "../modules/ai-trasformation/aiTrasformation.route";
import { aiToolsRouter } from "../modules/ai-tools/aiTools.route";
import { techStackRouter } from "../modules/techStack/techStack.route";
import { introVideoRouter } from "../modules/introVideo/introVideo.route";
import { portfolioRouter } from "../modules/ourPortfolio/ourPotfolio.route";
import { ourClientsRouter } from "../modules/ourClients/ourClients.route";
import { blogsRouter } from "../modules/blog/blog.route";
import { workProcessRouter } from "../modules/workProcess/workProcess.route";
import { careerRouter } from "../modules/career/career.route";
import { careerApplicationRouter } from "../modules/careerForm/careerForm.route";
import { careerBenefitsRouter } from "../modules/careerBenifits/careerBenifits.route";
import { workCultureRouter } from "../modules/workClucture/workClucture.route";
import { leadershipRouter } from "../modules/leadership/leadership.route";
import { ourTeamRouter } from "../modules/ourTeam/ourTeam.route";
import { awardsRouter } from "../modules/awards/awards.route";
import { testimonialsRouter } from "../modules/testimonials/testimonials.route";
import { servicesRouter } from "../modules/services/services.router";
import { industriesRouter } from "../modules/industries/industries.router";

const router = Router();
const moduleRoutes = [
  {
    path: "/auth",
    route: adminAuthRouter,
  },
  {
    path: "/admin-auth",
    route: adminAuthRouter,
  },

  {
    path: "/home-banner",
    route: homeBannerRouter,
  },
  {
    path: "/ai-trasformation",
    route: aiTrasformationRouter,
  },
  {
    path: "/ai-tools",
    route: aiToolsRouter,
  },
  {
    path: "/tech-stack",
    route: techStackRouter,
  },
  {
    path: "/intro-video",
    route: introVideoRouter,
  },
  {
    path: "/portfolio",
    route: portfolioRouter,
  },
  {
    path: "/our-clients",
    route: ourClientsRouter,
  },
  {
    path: "/counter",
    route: counterRouter,
  },
  {
    path: "/blogs",
    route: blogsRouter,
  },
  {
    path: "/categories",
    route: categoriesRouter,
  },
  {
    path: "/products",
    route: productsRouter,
  },
  {
    path: "/why-choose-us",
    route: whyChooseUsRouter,
  },
  {
    path: "/work-process",
    route: workProcessRouter,
  },
  {
    path: "/about-us",
    route: aboutUsRouter,
  },

  {
    path: "/enquiries-contacts",
    route: contactRouter,
  },
  {
    path: "/enquiries",
    route: enquiryRouter,
  },
  {
    path: "/career",
    route: careerRouter,
  },
  {
    path: "/career-form",
    route: careerApplicationRouter,
  },
  {
    path: "/career-benifits",
    route: careerBenefitsRouter,
  },
  {
    path: "/work-culture",
    route: workCultureRouter,
  },
  {
    path: "/ledership",
    route: leadershipRouter,
  },
  {
    path: "/our-team",
    route: ourTeamRouter,
  },
  {
    path: "/awards",
    route: awardsRouter,
  },
  {
    path: "/testimonials",
    route: testimonialsRouter,
  },

  {
    path: "/faq",
    route: faqRouter,
  },

  {
    path: "/privacy-policy",
    route: privacyPolicyRouter,
  },
  {
    path: "/terms-and-conditions",
    route: termsRouter,
  },
  {
    path: "/how-to-order",
    route: howToOrderRouter,
  },
  {
    path: "/services",
    route: servicesRouter,
  },
  {
    path: "/industries",
    route: industriesRouter,
  },

  {
    path: "/seo-pages",
    route: seoPagesRouter,
  },
  {
    path: "/settings",
    route: generalSettingsRouter,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
