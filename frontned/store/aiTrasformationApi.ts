import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// =====================================================
// TYPES (mirror aiTrasformation.interface.ts on the backend)
// =====================================================

export interface ILocalizedText {
  en: string;
  ar: string;
}

// One line in the "What's Included" list
export interface IIncludes {
  label: ILocalizedText;
}

// One card in "Our AI Strategy Services" (Discover / Plan / Build / Launch & Grow)
export interface IStrategy {
  name: ILocalizedText;
  img?: string;
}

export type AITrasformationStatus = "active" | "inactive";

// One AI Trasformation item inside the section
export interface IAITrasformations {
  _id: string;

  // Section 1: "Unlock The Power Of AI With The Right Strategy"
  title: ILocalizedText;
  subTitle: ILocalizedText;
  img?: string; // big banner image
  name: ILocalizedText; // "Overview"
  desc: ILocalizedText; // overview paragraphs
  includes: IIncludes[]; // "What's Included" list

  // Section 2: "Our AI Strategy Services"
  strategyTitle: ILocalizedText; // "Our AI Strategy"
  highlightText: ILocalizedText; // coloured word: "Services"
  strategySubTitle: ILocalizedText;
  strategies: IStrategy[]; // the cards

  status: AITrasformationStatus;
  createdAt: string;
  updatedAt: string;
}

// The page heading + list of items
export interface IAITrasformation {
  _id: string;

  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  trasformation: IAITrasformations[];
  createdAt: string;
  updatedAt: string;
}

interface AITrasformationResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// =====================================================
// AI TRASFORMATION API (public, read only)
// =====================================================

export const aiTrasformationApi = createApi({
  reducerPath: "aiTrasformationApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["AITrasformationSection", "AITrasformationItem"],

  endpoints: (builder) => ({
    // GET SECTION (title, highlightText, subTitle + items). null if not created yet.
    // Optional status filter applies to the items.
    getAITrasformation: builder.query<
      IAITrasformation | null,
      { status?: AITrasformationStatus } | void
    >({
      query: (args) => ({
        url: "/ai-trasformation",
        method: "GET",
        params: args?.status ? { status: args.status } : undefined,
      }),

      transformResponse: (
        response: AITrasformationResponse<IAITrasformation | null>,
      ): IAITrasformation | null => response.data ?? null,

      providesTags: (result) => [
        { type: "AITrasformationSection" as const, id: "SECTION" },
        ...(result?.trasformation ?? []).map((t) => ({
          type: "AITrasformationItem" as const,
          id: t._id,
        })),
      ],
    }),

    // GET ONE ITEM
    getTrasformationById: builder.query<IAITrasformations, string>({
      query: (trasformationId) =>
        `/ai-trasformation/trasformation/${trasformationId}`,

      transformResponse: (
        response: AITrasformationResponse<IAITrasformations>,
      ): IAITrasformations => response.data,

      providesTags: (_result, _error, trasformationId) => [
        { type: "AITrasformationItem", id: trasformationId },
      ],
    }),
  }),
});

// =====================================================
// EXPORT HOOKS
// =====================================================

export const { useGetAITrasformationQuery, useGetTrasformationByIdQuery } =
  aiTrasformationApi;
