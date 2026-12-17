import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Industries from './components/Industries'

export const metadata: Metadata = { title: 'Industries' }

const IndustriesPage = () => {
  return (
    <>
      <PageTItle title="Industries" />
      <Industries />
    </>
  )
}

export default IndustriesPage
