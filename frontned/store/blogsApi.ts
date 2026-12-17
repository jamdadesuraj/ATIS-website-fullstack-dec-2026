import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type BlogStatus = "active" | "inactive";

// One blog post
export interface IBlogPost {
  _id: string;
  img?: string;
  category: ILocalizedText;
  title: ILocalizedText;
  shortDesc: ILocalizedText;
  desc: ILocalizedText;
  readTime: ILocalizedText; // e.g. "5 min read"
  author: ILocalizedText;
  blockquote: ILocalizedText;
  status: BlogStatus;
}

export interface IBlogList {
  _id: string;
  title: ILocalizedText;
  highlightText: ILocalizedText; // coloured words
  subTitle: ILocalizedText;
  blogList: IBlogPost[];
  createdAt: string;
  updatedAt: string;
}

interface BlogsResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const blogsApi = createApi({
  reducerPath: "blogsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Blogs"],

  endpoints: (builder) => ({
    // list (blogStatus: 'active' returns only active posts, use it on the public site)
    getBlogs: builder.query<IBlogList[], { blogStatus?: BlogStatus } | void>({
      query: (args) => ({
        url: "/blogs",
        method: "GET",
        params: args?.blogStatus ? { blogStatus: args.blogStatus } : undefined,
      }),

      transformResponse: (response: BlogsResponse<IBlogList[]>) =>
        response.data ?? [],

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({ type: "Blogs" as const, id: _id })),
              { type: "Blogs" as const, id: "LIST" },
            ]
          : [{ type: "Blogs" as const, id: "LIST" }],
    }),

    // single section
    getBlogsById: builder.query<
      IBlogList,
      { id: string; blogStatus?: BlogStatus }
    >({
      query: ({ id, blogStatus }) => ({
        url: `/blogs/${id}`,
        method: "GET",
        params: blogStatus ? { blogStatus } : undefined,
      }),
      transformResponse: (response: BlogsResponse<IBlogList>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: "Blogs", id }],
    }),

    // single blog post (blog details page)
    getBlogPost: builder.query<IBlogPost, { id: string; blogId: string }>({
      query: ({ id, blogId }) => `/blogs/${id}/blogs/${blogId}`,
      transformResponse: (response: BlogsResponse<IBlogPost>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: "Blogs", id }],
    }),

    // create section
    createBlogs: builder.mutation<IBlogList, FormData>({
      query: (formData) => ({
        url: "/blogs",
        method: "POST",
        body: formData,
      }),
      transformResponse: (response: BlogsResponse<IBlogList>) => response.data,
      invalidatesTags: [{ type: "Blogs", id: "LIST" }],
    }),
  }),
});

export const {
  useGetBlogsQuery,
  useGetBlogsByIdQuery,
  useGetBlogPostQuery,
  useCreateBlogsMutation,
} = blogsApi;
