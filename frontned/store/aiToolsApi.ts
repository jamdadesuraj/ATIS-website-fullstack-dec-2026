import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type AiToolStatus = "active" | "inactive";

// One logo card
export interface IAiTool {
  _id: string;
  logo?: string;
  status: AiToolStatus;
}

export interface IAiTools {
  _id: string;
  title: ILocalizedText; // "AI Tools"
  highlightText: ILocalizedText; // coloured words: "We Use"
  subTitle: ILocalizedText; // "Here is a list of the AI tools we use..."
  aiToolList: IAiTool[]; // the logo cards
  createdAt: string;
  updatedAt: string;
}

interface AiToolsResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const aiToolsApi = createApi({
  reducerPath: "aiToolsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["AiTools"],

  endpoints: (builder) => ({
    // list (toolStatus: 'active' returns only active logos, use it on the public site)
    getAiTools: builder.query<IAiTools[], { toolStatus?: AiToolStatus } | void>(
      {
        query: (args) => ({
          url: "/ai-tools",
          method: "GET",
          params: args?.toolStatus
            ? { toolStatus: args.toolStatus }
            : undefined,
        }),

        transformResponse: (response: AiToolsResponse<IAiTools[]>) =>
          response.data ?? [],

        providesTags: (result) =>
          result
            ? [
                ...result.map(({ _id }) => ({
                  type: "AiTools" as const,
                  id: _id,
                })),
                { type: "AiTools" as const, id: "LIST" },
              ]
            : [{ type: "AiTools" as const, id: "LIST" }],
      },
    ),

    // single
    getAiToolsById: builder.query<
      IAiTools,
      { id: string; toolStatus?: AiToolStatus }
    >({
      query: ({ id, toolStatus }) => ({
        url: `/ai-tools/${id}`,
        method: "GET",
        params: toolStatus ? { toolStatus } : undefined,
      }),
      transformResponse: (response: AiToolsResponse<IAiTools>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: "AiTools", id }],
    }),
  }),
});

export const { useGetAiToolsQuery, useGetAiToolsByIdQuery } = aiToolsApi;
