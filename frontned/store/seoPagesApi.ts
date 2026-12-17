import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// =====================================================
// CONSTANTS (must match the backend seoPages.constants.ts)
// =====================================================

export const SEO_SECTIONS = [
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

// =====================================================
// TYPES
// =====================================================

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type SeoSection = (typeof SEO_SECTIONS)[number];
export type SeoField = `${SeoSection}${"Title" | "SubTitle" | "BgImage"}`;

// aboutTitle, aboutSubTitle, aboutBgImage, portfolioTitle, ...
export type ISEOPages = Record<SeoField, ILocalizedText> & {
  _id: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
};

// =====================================================
// API RESPONSE
// =====================================================

export interface SeoPagesResponse<T = ISEOPages | ISEOPages[]> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// =====================================================
// SEO PAGES API
// =====================================================

export const seoPagesApi = createApi({
  reducerPath: "seoPagesApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["SeoPages"],

  endpoints: (builder) => ({
    // GET ALL (the backend keeps a single record)
    getSeoPages: builder.query<ISEOPages[], void>({
      query: () => ({
        url: "/seo-pages",
        method: "GET",
      }),

      transformResponse: (response: SeoPagesResponse): ISEOPages[] => {
        if (Array.isArray(response.data)) return response.data;

        return response.data ? [response.data] : [];
      },

      providesTags: (result) =>
        result
          ? [
              ...result.map((page) => ({
                type: "SeoPages" as const,
                id: page._id,
              })),
              { type: "SeoPages" as const, id: "LIST" },
            ]
          : [{ type: "SeoPages" as const, id: "LIST" }],
    }),

    // GET BY ID
    getSeoPagesById: builder.query<ISEOPages, string>({
      query: (id) => ({
        url: `/seo-pages/${id}`,
        method: "GET",
      }),

      transformResponse: (response: SeoPagesResponse<ISEOPages>): ISEOPages =>
        response.data,

      providesTags: (_result, _error, id) => [{ type: "SeoPages", id }],
    }),
  }),
});

// =====================================================
// EXPORT HOOKS
// =====================================================

export const { useGetSeoPagesQuery, useGetSeoPagesByIdQuery } = seoPagesApi;
