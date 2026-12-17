import { configureStore } from '@reduxjs/toolkit'
import authSlice from './authSlice'
import { apiSlice } from './apiSlice'
import { settingApi } from './settingApi'
import { homeBannerApi } from './homeBanner'
import { aboutUsApi } from './aboutUsApi'
import { counterApi } from './counterApi'

import { faqApi } from './faqApi'

import { privacyApi } from './privacyPolicyApi'
import { contactApi } from './contactApi'

import { termsApi } from './termsApi'
import { productsApi } from './productsApi'

import { categoryApi } from './categoriesApi'
import ProductEnquiryApi from './productEnquiriesApi'
import { whyChooseUsApi } from './whyChooseUsApi'
import { howToOrderApi } from './howToOrderApi'
import { aiTrasformationApi } from './aiTrasformationApi'
import { aiToolsApi } from './aiToolsApi'
import { techStackApi } from './techStackApi'
import { introVideoApi } from './introVideoApi'
import { portfolioApi } from './portfolioApi'
import { ourClientsApi } from './ourClientsApi'
import { blogsApi } from './blogsApi'
import { workProcessApi } from './workProcessApi'
import { careerApi } from './careerApi'
import { careerFormApi } from './careerForm'
import { careerBenifitsApi } from './careerBenifitsApi'
import { workCultureApi } from './workCltureApi'
import { leadershipApi } from './ledershipApi'
import { teamApi } from './teamApi'
import { awardsApi } from './awardsApi'
import { testimonialsApi } from './testimonialsApi'
import { servicesApi } from './servicesApi'
import { industryApi } from './industryApi'
import { seoPagesApi } from './seoPagesApi'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    [apiSlice.reducerPath]: apiSlice.reducer,
    [categoryApi.reducerPath]: categoryApi.reducer,

    [homeBannerApi.reducerPath]: homeBannerApi.reducer,
    [aiTrasformationApi.reducerPath]: aiTrasformationApi.reducer,
    [aiToolsApi.reducerPath]: aiToolsApi.reducer,
    [techStackApi.reducerPath]: techStackApi.reducer,
    [introVideoApi.reducerPath]: introVideoApi.reducer,
    [portfolioApi.reducerPath]: portfolioApi.reducer,
    [ourClientsApi.reducerPath]: ourClientsApi.reducer,
    [blogsApi.reducerPath]: blogsApi.reducer,

    [aboutUsApi.reducerPath]: aboutUsApi.reducer,
    [counterApi.reducerPath]: counterApi.reducer,
    [ProductEnquiryApi.reducerPath]: ProductEnquiryApi.reducer,
    [whyChooseUsApi.reducerPath]: whyChooseUsApi.reducer,
    [howToOrderApi.reducerPath]: howToOrderApi.reducer,
    [workProcessApi.reducerPath]: workProcessApi.reducer,
    [careerApi.reducerPath]: careerApi.reducer,
    [careerFormApi.reducerPath]: careerFormApi.reducer,
    [careerBenifitsApi.reducerPath]: careerBenifitsApi.reducer,
    [workCultureApi.reducerPath]: workCultureApi.reducer,
    [leadershipApi.reducerPath]: leadershipApi.reducer,
    [teamApi.reducerPath]: teamApi.reducer,
    [awardsApi.reducerPath]: awardsApi.reducer,
    [testimonialsApi.reducerPath]: testimonialsApi.reducer,
    [servicesApi.reducerPath]: servicesApi.reducer,
    [industryApi.reducerPath]: industryApi.reducer,
    [seoPagesApi.reducerPath]: seoPagesApi.reducer,

    [faqApi.reducerPath]: faqApi.reducer,

    [privacyApi.reducerPath]: privacyApi.reducer,

    [contactApi.reducerPath]: contactApi.reducer,

    [termsApi.reducerPath]: termsApi.reducer,
    [productsApi.reducerPath]: productsApi.reducer,

    [settingApi.reducerPath]: settingApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      apiSlice.middleware,
      categoryApi.middleware,
      homeBannerApi.middleware,
      aiTrasformationApi.middleware,
      aiToolsApi.middleware,
      techStackApi.middleware,
      introVideoApi.middleware,
      portfolioApi.middleware,
      ourClientsApi.middleware,
      blogsApi.middleware,
      workProcessApi.middleware,
      careerApi.middleware,
      careerFormApi.middleware,
      careerBenifitsApi.middleware,
      workCultureApi.middleware,
      leadershipApi.middleware,
      teamApi.middleware,
      awardsApi.middleware,
      testimonialsApi.middleware,
      servicesApi.middleware,
      industryApi.middleware,
      seoPagesApi.middleware,

      ProductEnquiryApi.middleware,
      aboutUsApi.middleware,
      counterApi.middleware,
      faqApi.middleware,
      privacyApi.middleware,
      contactApi.middleware,
      termsApi.middleware,
      productsApi.middleware,
      settingApi.middleware,
      whyChooseUsApi.middleware,
      howToOrderApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
