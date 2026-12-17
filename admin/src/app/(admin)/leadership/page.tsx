import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Ledership from './components/Ledership'

export const metadata: Metadata = { title: 'Ledership' }

const LedershipPage = () => {
  return (
    <>
      <PageTItle title="Ledership" />
      <Ledership />
    </>
  )
}

export default LedershipPage
