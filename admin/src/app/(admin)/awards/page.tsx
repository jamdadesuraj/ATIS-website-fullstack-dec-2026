import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Awards from './components/Awards'

export const metadata: Metadata = { title: 'Awards' }

const AwardsPage = () => {
  return (
    <>
      <PageTItle title="Awards" />
      <Awards />
    </>
  )
}

export default AwardsPage
