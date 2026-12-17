import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Portfolio from './components/Portfolio'

export const metadata: Metadata = { title: 'Portfolio' }

const PortfolioPage = () => {
  return (
    <>
      <PageTItle title="Portfolio" />
      <Portfolio />
    </>
  )
}

export default PortfolioPage
