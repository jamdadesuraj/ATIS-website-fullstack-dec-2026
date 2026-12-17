import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type PortfolioStatus = "active" | "inactive";

// One project card (image + project name + category)
export interface IPortfolioItem {
  _id: string;
  img?: string;
  category: ILocalizedText; // "Mobile Apps" (filter tab)
  projectName: ILocalizedText; // "Interior Design App"
  status: PortfolioStatus;
}

export interface IPortfolioSection {
  _id: string;
  title: ILocalizedText; // "Our"
  highlightText: ILocalizedText; // coloured word: "Portfolio"
  subTitle: ILocalizedText; // "A selection of apps, websites and AI products..."
  portfolioList: IPortfolioItem[];
  createdAt: string;
  updatedAt: string;
}

interface PortfolioResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const portfolioApi = createApi({
  reducerPath: "portfolioApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Portfolio"],

  endpoints: (builder) => ({
    // list (portfolioStatus: 'active' returns only active projects, use it on the public site)
    getPortfolio: builder.query<
      IPortfolioSection[],
      { portfolioStatus?: PortfolioStatus } | void
    >({
      query: (args) => ({
        url: "/portfolio",
        method: "GET",
        params: args?.portfolioStatus
          ? { portfolioStatus: args.portfolioStatus }
          : undefined,
      }),

      transformResponse: (response: PortfolioResponse<IPortfolioSection[]>) =>
        response.data ?? [],

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "Portfolio" as const,
                id: _id,
              })),
              { type: "Portfolio" as const, id: "LIST" },
            ]
          : [{ type: "Portfolio" as const, id: "LIST" }],
    }),

    // single
    getPortfolioById: builder.query<
      IPortfolioSection,
      { id: string; portfolioStatus?: PortfolioStatus }
    >({
      query: ({ id, portfolioStatus }) => ({
        url: `/portfolio/${id}`,
        method: "GET",
        params: portfolioStatus ? { portfolioStatus } : undefined,
      }),
      transformResponse: (response: PortfolioResponse<IPortfolioSection>) =>
        response.data,
      providesTags: (_result, _error, { id }) => [{ type: "Portfolio", id }],
    }),
  }),
});

export const { useGetPortfolioQuery, useGetPortfolioByIdQuery } = portfolioApi;
