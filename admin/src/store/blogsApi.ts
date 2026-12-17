import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type BlogStatus = 'active' | 'inactive'

// One blog post
export interface IBlogPost {
  _id: string
  img?: string
  category: ILocalizedText
  title: ILocalizedText
  shortDesc: ILocalizedText
  desc: ILocalizedText
  readTime: ILocalizedText // e.g. "5 min read"
  author: ILocalizedText
  blockquote: ILocalizedText
  status: BlogStatus
}

export interface IBlogList {
  _id: string
  title: ILocalizedText
  highlightText: ILocalizedText // coloured words
  subTitle: ILocalizedText
  blogList: IBlogPost[]
  createdAt: string
  updatedAt: string
}

interface BlogsResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * FormData fields expected by the backend:
 *
 * CREATE / UPDATE section  (POST /blogs, PUT /blogs/:id)
 *   title[en], title[ar]
 *   highlightText[en], highlightText[ar]
 *   subTitle[en], subTitle[ar]
 *   (update: send only what changed)
 *
 * ADD blog  (POST /blogs/:id/blogs)
 *   img (File, required)
 *   category[en|ar], title[en|ar], shortDesc[en|ar], desc[en|ar],
 *   readTime[en|ar], author[en|ar], blockquote[en|ar]
 *   status ('active' | 'inactive', optional)
 *
 * UPDATE blog  (PATCH /blogs/:id/blogs/:blogId)
 *   any of the fields above, plus img (File) to replace the image
 */

export const blogsApi = createApi({
  reducerPath: 'blogsApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token

      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }

      // Do NOT set Content-Type here. For FormData the browser must set
      // multipart/form-data with the boundary, otherwise multer can't parse
      // the body and req.file / req.body come through empty.
      return headers
    },
  }),

  tagTypes: ['Blogs'],

  endpoints: (builder) => ({
    // list (blogStatus: 'active' returns only active posts, use it on the public site)
    getBlogs: builder.query<IBlogList[], { blogStatus?: BlogStatus } | void>({
      query: (args) => ({
        url: '/blogs',
        method: 'GET',
        params: args?.blogStatus ? { blogStatus: args.blogStatus } : undefined,
      }),

      transformResponse: (response: BlogsResponse<IBlogList[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Blogs' as const, id: _id })), { type: 'Blogs' as const, id: 'LIST' }]
          : [{ type: 'Blogs' as const, id: 'LIST' }],
    }),

    // single section
    getBlogsById: builder.query<IBlogList, { id: string; blogStatus?: BlogStatus }>({
      query: ({ id, blogStatus }) => ({
        url: `/blogs/${id}`,
        method: 'GET',
        params: blogStatus ? { blogStatus } : undefined,
      }),
      transformResponse: (response: BlogsResponse<IBlogList>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'Blogs', id }],
    }),

    // single blog post (blog details page)
    getBlogPost: builder.query<IBlogPost, { id: string; blogId: string }>({
      query: ({ id, blogId }) => `/blogs/${id}/blogs/${blogId}`,
      transformResponse: (response: BlogsResponse<IBlogPost>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'Blogs', id }],
    }),

    // create section
    createBlogs: builder.mutation<IBlogList, FormData>({
      query: (formData) => ({
        url: '/blogs',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: BlogsResponse<IBlogList>) => response.data,
      invalidatesTags: [{ type: 'Blogs', id: 'LIST' }],
    }),

    // update section text
    updateBlogs: builder.mutation<IBlogList, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/blogs/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: BlogsResponse<IBlogList>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Blogs', id },
        { type: 'Blogs', id: 'LIST' },
      ],
    }),

    // delete section (and all its images)
    deleteBlogs: builder.mutation<IBlogList, string>({
      query: (id) => ({
        url: `/blogs/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: BlogsResponse<IBlogList>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Blogs', id },
        { type: 'Blogs', id: 'LIST' },
      ],
    }),

    // add one blog post
    addBlogPost: builder.mutation<IBlogList, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/blogs/${id}/blogs`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: BlogsResponse<IBlogList>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Blogs', id },
        { type: 'Blogs', id: 'LIST' },
      ],
    }),

    // update one blog post
    updateBlogPost: builder.mutation<IBlogList, { id: string; blogId: string; data: FormData }>({
      query: ({ id, blogId, data }) => ({
        url: `/blogs/${id}/blogs/${blogId}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: BlogsResponse<IBlogList>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Blogs', id },
        { type: 'Blogs', id: 'LIST' },
      ],
    }),

    // delete one blog post
    deleteBlogPost: builder.mutation<IBlogList, { id: string; blogId: string }>({
      query: ({ id, blogId }) => ({
        url: `/blogs/${id}/blogs/${blogId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: BlogsResponse<IBlogList>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Blogs', id },
        { type: 'Blogs', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetBlogsQuery,
  useGetBlogsByIdQuery,
  useGetBlogPostQuery,
  useCreateBlogsMutation,
  useUpdateBlogsMutation,
  useDeleteBlogsMutation,
  useAddBlogPostMutation,
  useUpdateBlogPostMutation,
  useDeleteBlogPostMutation,
} = blogsApi
