import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import IntroVideo from './components/IntroVideo'

export const metadata: Metadata = { title: 'Intro Video' }

const IntroVideoPage = () => {
  return (
    <>
      <PageTItle title="Intro Video" />
      <IntroVideo />
    </>
  )
}

export default IntroVideoPage
