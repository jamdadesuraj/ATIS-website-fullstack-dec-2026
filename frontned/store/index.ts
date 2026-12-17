import { workProcessApi } from "./workProcessApi";
import { configureStore } from "@reduxjs/toolkit";
import { homeBannerApi } from "./homeBanner";
import { aiTrasformationApi } from "./aiTrasformationApi";
import { aiToolsApi } from "./aiToolsApi";
import { techStackApi } from "./techStackApi";
import { introVideoApi } from "./introVideoApi";
import { portfolioApi } from "./portfolioApi";
import { counterApi } from "./counterApi";
import { ourClientsApi } from "./ourClientsApi";
import { blogsApi } from "./blogsApi";
import { settingApi } from "./settingApi";
import { productsApi } from "./productsApi";
import { careerApi } from "./careerApi";
import { workCultureApi } from "./workCltureApi";
import { careerFormApi } from "./careerForm";
import { careerBenifitsApi } from "./careerBenifitsApi";
import { aboutUsApi } from "./aboutUsApi";
import { whyChooseUsApi } from "./whyChooseUsApi";
import { leadershipApi } from "./ledershipApi";
import { teamApi } from "./teamApi";
import { awardsApi } from "./awardsApi";
import { testimonialsApi } from "./testimonialsApi";
import { privacyApi } from "./privacyPolicyApi";
import { termsApi } from "./termsApi";
import { contactApi } from "./contactApi";
import { servicesApi } from "./servicesApi";
import { faqApi } from "./faqApi";
import { industryApi } from "./industryApi";
import { seoPagesApi } from "./seoPagesApi";

export const store = configureStore({
  reducer: {
    homeBannerApi: homeBannerApi.reducer,
    aiTrasformationApi: aiTrasformationApi.reducer,
    aiToolsApi: aiToolsApi.reducer,
    techStackApi: techStackApi.reducer,
    introVideoApi: introVideoApi.reducer,
    portfolioApi: portfolioApi.reducer,
    counterApi: counterApi.reducer,
    ourClientsApi: ourClientsApi.reducer,
    blogsApi: blogsApi.reducer,
    settingApi: settingApi.reducer,
    productsApi: productsApi.reducer,
    careerApi: careerApi.reducer,
    careerFormApi: careerFormApi.reducer,
    careerBenifitsApi: careerBenifitsApi.reducer,
    workCultureApi: workCultureApi.reducer,
    aboutUsApi: aboutUsApi.reducer,
    whyChooseUsApi: whyChooseUsApi.reducer,
    leadershipApi: leadershipApi.reducer,
    teamApi: teamApi.reducer,
    awardsApi: awardsApi.reducer,
    testimonialsApi: testimonialsApi.reducer,
    privacyApi: privacyApi.reducer,
    termsApi: termsApi.reducer,
    contactApi: contactApi.reducer,
    servicesApi: servicesApi.reducer,
    workProcessApi: workProcessApi.reducer,
    faqApi: faqApi.reducer,
    industryApi: industryApi.reducer,
    seoPagesApi: seoPagesApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      homeBannerApi.middleware,
      aiTrasformationApi.middleware,
      aiToolsApi.middleware,
      techStackApi.middleware,
      introVideoApi.middleware,
      portfolioApi.middleware,
      counterApi.middleware,
      ourClientsApi.middleware,
      blogsApi.middleware,
      settingApi.middleware,
      productsApi.middleware,
      careerApi.middleware,
      careerFormApi.middleware,
      careerBenifitsApi.middleware,
      workCultureApi.middleware,
      aboutUsApi.middleware,
      whyChooseUsApi.middleware,
      leadershipApi.middleware,
      teamApi.middleware,
      awardsApi.middleware,
      testimonialsApi.middleware,
      privacyApi.middleware,
      termsApi.middleware,
      contactApi.middleware,
      servicesApi.middleware,
      workProcessApi.middleware,
      faqApi.middleware,
      industryApi.middleware,
      seoPagesApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
