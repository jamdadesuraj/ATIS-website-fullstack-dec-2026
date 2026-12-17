import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import SEO from './components/SEO'

export const metadata: Metadata = { title: 'SEO Pages' }

const SEOPage = () => {
  return (
    <>
      <PageTItle title="SEO Pages" />
      <SEO />
    </>
  )
}

export default SEOPage
