import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type TechStatus = "active" | "inactive";

// One technology card (logo + name + category label)
export interface ITechCat {
  _id: string;
  logo?: string;
  title: ILocalizedText; // "Bootstrap"
  subTitle: ILocalizedText; // "FRONTEND"
  status: TechStatus;
}

export interface ITechStack {
  _id: string;
  title: ILocalizedText; // "Our Tech Stack"
  highlightText: ILocalizedText; // coloured words: "And Technology"
  subTitle: ILocalizedText; // "A comprehensive list of the technologies..."
  category: ITechCat[];
  createdAt: string;
  updatedAt: string;
}

interface TechStackResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const techStackApi = createApi({
  reducerPath: "techStackApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["TechStack"],

  endpoints: (builder) => ({
    // list (categoryStatus: 'active' returns only active cards, use it on the public site)
    getTechStack: builder.query<
      ITechStack[],
      { categoryStatus?: TechStatus } | void
    >({
      query: (args) => ({
        url: "/tech-stack",
        method: "GET",
        params: args?.categoryStatus
          ? { categoryStatus: args.categoryStatus }
          : undefined,
      }),

      transformResponse: (response: TechStackResponse<ITechStack[]>) =>
        response.data ?? [],

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "TechStack" as const,
                id: _id,
              })),
              { type: "TechStack" as const, id: "LIST" },
            ]
          : [{ type: "TechStack" as const, id: "LIST" }],
    }),

    // single
    getTechStackById: builder.query<
      ITechStack,
      { id: string; categoryStatus?: TechStatus }
    >({
      query: ({ id, categoryStatus }) => ({
        url: `/tech-stack/${id}`,
        method: "GET",
        params: categoryStatus ? { categoryStatus } : undefined,
      }),
      transformResponse: (response: TechStackResponse<ITechStack>) =>
        response.data,
      providesTags: (_result, _error, { id }) => [{ type: "TechStack", id }],
    }),
  }),
});

export const { useGetTechStackQuery, useGetTechStackByIdQuery } = techStackApi;
