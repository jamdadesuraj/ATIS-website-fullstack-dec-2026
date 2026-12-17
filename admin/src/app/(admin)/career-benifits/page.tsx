import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import CareerBenifits from './components/CareerBenifits'

export const metadata: Metadata = { title: 'Career Benifits' }

const CareerBenifitsPage = () => {
  return (
    <>
      <PageTItle title="Career Benifits" />
      <CareerBenifits />
    </>
  )
}

export default CareerBenifitsPage
