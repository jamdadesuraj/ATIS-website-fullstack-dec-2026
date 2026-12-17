import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type LeaderStatus = "active" | "inactive";

// One leader card
export interface ILeader {
  _id: string;
  img?: string;
  designation: ILocalizedText;
  name: ILocalizedText;
  shortDesc: ILocalizedText;
  status: LeaderStatus;
}

export interface ILeadership {
  _id: string;
  badge: ILocalizedText;
  title: ILocalizedText;
  highlightText: ILocalizedText; // coloured words
  subTitle: ILocalizedText;
  ledershipList: ILeader[]; // the leader cards
  createdAt: string;
  updatedAt: string;
}

interface LeadershipResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const leadershipApi = createApi({
  reducerPath: "leadershipApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Leadership"],

  endpoints: (builder) => ({
    // list (status: 'active' returns only active leaders, use it on the public site)
    getLeadership: builder.query<
      ILeadership[],
      { status?: LeaderStatus } | void
    >({
      query: (args) => ({
        url: "/ledership",
        method: "GET",
        params: args?.status ? { status: args.status } : undefined,
      }),

      transformResponse: (response: LeadershipResponse<ILeadership[]>) =>
        response.data ?? [],

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "Leadership" as const,
                id: _id,
              })),
              { type: "Leadership" as const, id: "LIST" },
            ]
          : [{ type: "Leadership" as const, id: "LIST" }],
    }),

    // single
    getLeadershipById: builder.query<
      ILeadership,
      { id: string; status?: LeaderStatus }
    >({
      query: ({ id, status }) => ({
        url: `/ledership/${id}`,
        method: "GET",
        params: status ? { status } : undefined,
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) =>
        response.data,
      providesTags: (_result, _error, { id }) => [{ type: "Leadership", id }],
    }),

    // create section (text only)
    createLeadership: builder.mutation<ILeadership, FormData>({
      query: (formData) => ({
        url: "/ledership",
        method: "POST",
        body: formData,
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) =>
        response.data,
      invalidatesTags: [{ type: "Leadership", id: "LIST" }],
    }),

    // update section text
    updateLeadership: builder.mutation<
      ILeadership,
      { id: string; data: FormData }
    >({
      query: ({ id, data }) => ({
        url: `/ledership/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Leadership", id },
        { type: "Leadership", id: "LIST" },
      ],
    }),

    // delete section (and all its leaders)
    deleteLeadership: builder.mutation<ILeadership, string>({
      query: (id) => ({
        url: `/ledership/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) =>
        response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: "Leadership", id },
        { type: "Leadership", id: "LIST" },
      ],
    }),

    // add one leader to a section
    addLeader: builder.mutation<ILeadership, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/ledership/${id}/leaders`,
        method: "POST",
        body: data,
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Leadership", id },
        { type: "Leadership", id: "LIST" },
      ],
    }),

    // change one leader (text, status and/or image)
    updateLeader: builder.mutation<
      ILeadership,
      { id: string; leaderId: string; data: FormData }
    >({
      query: ({ id, leaderId, data }) => ({
        url: `/ledership/${id}/leaders/${leaderId}`,
        method: "PATCH",
        body: data,
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Leadership", id },
        { type: "Leadership", id: "LIST" },
      ],
    }),

    // remove one leader
    deleteLeader: builder.mutation<
      ILeadership,
      { id: string; leaderId: string }
    >({
      query: ({ id, leaderId }) => ({
        url: `/ledership/${id}/leaders/${leaderId}`,
        method: "DELETE",
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Leadership", id },
        { type: "Leadership", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetLeadershipQuery,
  useGetLeadershipByIdQuery,
  useCreateLeadershipMutation,
  useUpdateLeadershipMutation,
  useDeleteLeadershipMutation,
  useAddLeaderMutation,
  useUpdateLeaderMutation,
  useDeleteLeaderMutation,
} = leadershipApi;
