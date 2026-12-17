import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import AITools from './components/AITools'

export const metadata: Metadata = { title: 'AI Tools' }

const AIToolsPage = () => {
  return (
    <>
      <PageTItle title="AI Tools" />
      <AITools />
    </>
  )
}

export default AIToolsPage
