import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type ClientStatus = "active" | "inactive";

// One client logo
export interface IClient {
  _id: string;
  logo?: string;
  status: ClientStatus;
}

export interface IOurClients {
  _id: string;
  title: ILocalizedText;
  highlightText: ILocalizedText; // coloured words
  subTitle: ILocalizedText;
  clientList: IClient[]; // the logos
  createdAt: string;
  updatedAt: string;
}

interface OurClientsResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const ourClientsApi = createApi({
  reducerPath: "ourClientsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["OurClients"],

  endpoints: (builder) => ({
    // list (clientStatus: 'active' returns only active logos, use it on the public site)
    getOurClients: builder.query<
      IOurClients[],
      { clientStatus?: ClientStatus } | void
    >({
      query: (args) => ({
        url: "/our-clients",
        method: "GET",
        params: args?.clientStatus
          ? { clientStatus: args.clientStatus }
          : undefined,
      }),

      transformResponse: (response: OurClientsResponse<IOurClients[]>) =>
        response.data ?? [],

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "OurClients" as const,
                id: _id,
              })),
              { type: "OurClients" as const, id: "LIST" },
            ]
          : [{ type: "OurClients" as const, id: "LIST" }],
    }),

    // single
    getOurClientsById: builder.query<
      IOurClients,
      { id: string; clientStatus?: ClientStatus }
    >({
      query: ({ id, clientStatus }) => ({
        url: `/our-clients/${id}`,
        method: "GET",
        params: clientStatus ? { clientStatus } : undefined,
      }),
      transformResponse: (response: OurClientsResponse<IOurClients>) =>
        response.data,
      providesTags: (_result, _error, { id }) => [{ type: "OurClients", id }],
    }),
  }),
});

export const { useGetOurClientsQuery, useGetOurClientsByIdQuery } =
  ourClientsApi;
