import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Career from './components/Career'

export const metadata: Metadata = { title: 'Career' }

const CareerPage = () => {
  return (
    <>
      <PageTItle title="Career" />
      <Career />
    </>
  )
}

export default CareerPage
