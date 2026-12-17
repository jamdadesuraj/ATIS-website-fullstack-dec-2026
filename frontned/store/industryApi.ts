import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IChallenges {
  label: ILocalizedText;
}

export interface IWhy {
  label: ILocalizedText;
}

export interface ICounter {
  label: ILocalizedText;
  value: ILocalizedText;
}

// One industry card inside the section
export interface IIndustry {
  _id: string;

  img: string;
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  shortDesc: ILocalizedText;
  challengesTitle: ILocalizedText;
  whyTitle: ILocalizedText;
  challenges: IChallenges[];
  Why: IWhy[];
  counter: ICounter[];
  desc?: ILocalizedText; // HTML from a rich-text editor
  isDeleted: boolean;
  createdAt: string; // Date is serialized as a string in JSON
  updatedAt: string;
}

// The Industries section: heading text + list of industries
export interface IIndustries {
  _id: string;

  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  industry: IIndustry[];
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// Section body is plain JSON (no uploads)
export interface IIndustriesSectionInput {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
}

export type IIndustriesSectionUpdate = {
  title?: Partial<ILocalizedText>;
  highlightText?: Partial<ILocalizedText>;
  subTitle?: Partial<ILocalizedText>;
  isDeleted?: boolean;
};

// =====================================================
// API RESPONSE
// =====================================================

export interface IndustryResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// =====================================================
// INDUSTRY API
// =====================================================

export const industryApi = createApi({
  reducerPath: "industryApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["IndustriesSection", "Industry"],

  endpoints: (builder) => ({
    /* =====================  SECTION  ===================== */

    // GET SECTION (title, highlightText, subTitle + industries). null if not created yet
    getIndustries: builder.query<IIndustries | null, void>({
      query: () => ({
        url: "/industries",
        method: "GET",
      }),

      transformResponse: (
        response: IndustryResponse<IIndustries | null>,
      ): IIndustries | null => response.data ?? null,

      providesTags: (result) => [
        { type: "IndustriesSection" as const, id: "SECTION" },
        ...(result?.industry ?? []).map((i) => ({
          type: "Industry" as const,
          id: i._id,
        })),
      ],
    }),

    /* =====================  INDUSTRY ITEMS  ===================== */

    // GET ONE INDUSTRY
    getIndustryById: builder.query<IIndustry, string>({
      query: (industryId) => ({
        url: `/industries/industry/${industryId}`,
        method: "GET",
      }),

      transformResponse: (response: IndustryResponse<IIndustry>): IIndustry =>
        response.data,

      providesTags: (_result, _error, industryId) => [
        { type: "Industry", id: industryId },
      ],
    }),
  }),
});

// =====================================================
// EXPORT HOOKS
// =====================================================

export const { useGetIndustriesQuery, useGetIndustryByIdQuery } = industryApi;
