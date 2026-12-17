import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Blogs from './components/BlogList'

export const metadata: Metadata = { title: 'Blogs' }

const BlogListPage = () => {
  return (
    <>
      <PageTItle title="Blogs" />
      <Blogs />
    </>
  )
}

export default BlogListPage
