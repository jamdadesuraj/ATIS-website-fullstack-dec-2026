import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const MAX_IMAGES = 10;

// =====================================================
// TYPES
// =====================================================

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ISpecifications {
  label: ILocalizedText;
  value: ILocalizedText;
}

export interface IProduct {
  _id: string;
  images: string[];
  category: ILocalizedText;
  productName: ILocalizedText;
  shortDesc: ILocalizedText;
  specifications: ISpecifications[];
  desc?: ILocalizedText;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IProductSection {
  _id: string;
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  product: IProduct[];
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export type IHeading = Pick<
  IProductSection,
  "title" | "highlightText" | "subTitle"
>;

export interface ProductsResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// =====================================================
// PRODUCTS API
// =====================================================

export const productsApi = createApi({
  reducerPath: "productsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Products"],

  endpoints: (builder) => ({
    // GET HEADING + PRODUCTS
    getProducts: builder.query<IProductSection | null, void>({
      query: () => "/products",
      transformResponse: (response: ProductsResponse<IProductSection | null>) =>
        response.data,
      providesTags: ["Products"],
    }),

    // ADD / EDIT HEADING (JSON)
    updateHeading: builder.mutation<IProductSection, IHeading>({
      query: (body) => ({ url: "/products/heading", method: "PUT", body }),
      transformResponse: (response: ProductsResponse<IProductSection>) =>
        response.data,
      invalidatesTags: ["Products"],
    }),

    getProductsById: builder.query<IProduct, string>({
      query: (id) => `/products/${id}`,
      transformResponse: (response: ProductsResponse<IProduct>) =>
        response.data,
      providesTags: ["Products"],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductsByIdQuery,
  useUpdateHeadingMutation,
} = productsApi;
