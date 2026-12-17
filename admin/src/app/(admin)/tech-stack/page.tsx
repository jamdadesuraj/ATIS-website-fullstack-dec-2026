import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import TechStack from './components/TechStack'

export const metadata: Metadata = { title: 'Tech Stack' }

const TechStackPage = () => {
  return (
    <>
      <PageTItle title="Tech Stack" />
      <TechStack />
    </>
  )
}

export default TechStackPage
