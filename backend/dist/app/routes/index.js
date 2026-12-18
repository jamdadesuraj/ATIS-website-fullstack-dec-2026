"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const general_settings_routes_1 = require("../modules/general-settings/general-settings.routes");
const homeBanner_route_1 = require("../modules/homeBanner/homeBanner.route");
const about_route_1 = require("../modules/aboutUs/about.route");
const counter_route_1 = require("../modules/counter/counter.route");
const faq_route_1 = require("../modules/faq/faq.route");
const privacypolicy_route_1 = require("../modules/privacypolicy/privacypolicy.route");
const terms_route_1 = require("../modules/terms/terms.route");
const contacts_route_1 = require("../modules/contacts/contacts.route");
const product_router_1 = require("../modules/products/product.router");
const seoPages_route_1 = require("../modules/seo-pages/seoPages.route");
const categories_route_1 = require("../modules/categories/categories.route");
const whyUs_route_1 = require("../modules/whyUs/whyUs.route");
const howToOrders_route_1 = require("../modules/howToOrder/howToOrders.route");
const enquiryForm_route_1 = require("../modules/enquiryForm/enquiryForm.route");
const adminRoute_1 = require("../modules/admin/adminRoute");
const aiTrasformation_route_1 = require("../modules/ai-trasformation/aiTrasformation.route");
const aiTools_route_1 = require("../modules/ai-tools/aiTools.route");
const techStack_route_1 = require("../modules/techStack/techStack.route");
const introVideo_route_1 = require("../modules/introVideo/introVideo.route");
const ourPotfolio_route_1 = require("../modules/ourPortfolio/ourPotfolio.route");
const ourClients_route_1 = require("../modules/ourClients/ourClients.route");
const blog_route_1 = require("../modules/blog/blog.route");
const workProcess_route_1 = require("../modules/workProcess/workProcess.route");
const career_route_1 = require("../modules/career/career.route");
const careerForm_route_1 = require("../modules/careerForm/careerForm.route");
const careerBenifits_route_1 = require("../modules/careerBenifits/careerBenifits.route");
const workClucture_route_1 = require("../modules/workClucture/workClucture.route");
const leadership_route_1 = require("../modules/leadership/leadership.route");
const ourTeam_route_1 = require("../modules/ourTeam/ourTeam.route");
const awards_route_1 = require("../modules/awards/awards.route");
const testimonials_route_1 = require("../modules/testimonials/testimonials.route");
const services_router_1 = require("../modules/services/services.router");
const industries_router_1 = require("../modules/industries/industries.router");
const router = (0, express_1.Router)();
const moduleRoutes = [
    {
        path: "/auth",
        route: adminRoute_1.adminAuthRouter,
    },
    {
        path: "/admin-auth",
        route: adminRoute_1.adminAuthRouter,
    },
    {
        path: "/home-banner",
        route: homeBanner_route_1.homeBannerRouter,
    },
    {
        path: "/ai-trasformation",
        route: aiTrasformation_route_1.aiTrasformationRouter,
    },
    {
        path: "/ai-tools",
        route: aiTools_route_1.aiToolsRouter,
    },
    {
        path: "/tech-stack",
        route: techStack_route_1.techStackRouter,
    },
    {
        path: "/intro-video",
        route: introVideo_route_1.introVideoRouter,
    },
    {
        path: "/portfolio",
        route: ourPotfolio_route_1.portfolioRouter,
    },
    {
        path: "/our-clients",
        route: ourClients_route_1.ourClientsRouter,
    },
    {
        path: "/counter",
        route: counter_route_1.counterRouter,
    },
    {
        path: "/blogs",
        route: blog_route_1.blogsRouter,
    },
    {
        path: "/categories",
        route: categories_route_1.categoriesRouter,
    },
    {
        path: "/products",
        route: product_router_1.productsRouter,
    },
    {
        path: "/why-choose-us",
        route: whyUs_route_1.whyChooseUsRouter,
    },
    {
        path: "/work-process",
        route: workProcess_route_1.workProcessRouter,
    },
    {
        path: "/about-us",
        route: about_route_1.aboutUsRouter,
    },
    {
        path: "/enquiries-contacts",
        route: contacts_route_1.contactRouter,
    },
    {
        path: "/enquiries",
        route: enquiryForm_route_1.enquiryRouter,
    },
    {
        path: "/career",
        route: career_route_1.careerRouter,
    },
    {
        path: "/career-form",
        route: careerForm_route_1.careerApplicationRouter,
    },
    {
        path: "/career-benifits",
        route: careerBenifits_route_1.careerBenefitsRouter,
    },
    {
        path: "/work-culture",
        route: workClucture_route_1.workCultureRouter,
    },
    {
        path: "/ledership",
        route: leadership_route_1.leadershipRouter,
    },
    {
        path: "/our-team",
        route: ourTeam_route_1.ourTeamRouter,
    },
    {
        path: "/awards",
        route: awards_route_1.awardsRouter,
    },
    {
        path: "/testimonials",
        route: testimonials_route_1.testimonialsRouter,
    },
    {
        path: "/faq",
        route: faq_route_1.faqRouter,
    },
    {
        path: "/privacy-policy",
        route: privacypolicy_route_1.privacyPolicyRouter,
    },
    {
        path: "/terms-and-conditions",
        route: terms_route_1.termsRouter,
    },
    {
        path: "/how-to-order",
        route: howToOrders_route_1.howToOrderRouter,
    },
    {
        path: "/services",
        route: services_router_1.servicesRouter,
    },
    {
        path: "/industries",
        route: industries_router_1.industriesRouter,
    },
    {
        path: "/seo-pages",
        route: seoPages_route_1.seoPagesRouter,
    },
    {
        path: "/settings",
        route: general_settings_routes_1.generalSettingsRouter,
    },
];
moduleRoutes.forEach((route) => router.use(route.path, route.route));
exports.default = router;
