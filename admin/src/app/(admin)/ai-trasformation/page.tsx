import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import AITrasformation from './components/AITrasformation'

export const metadata: Metadata = { title: 'AI Trasformation' }

const AITrasformationPage = () => {
  return (
    <>
      <PageTItle title="AI Trasformation" />
      <AITrasformation />
    </>
  )
}

export default AITrasformationPage
