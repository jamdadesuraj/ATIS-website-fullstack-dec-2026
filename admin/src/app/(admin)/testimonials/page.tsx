import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Testimonials from './components/Testimonials'

export const metadata: Metadata = { title: 'Testimonials' }

const TestimonialsPage = () => {
  return (
    <>
      <PageTItle title="Testimonials" />
      <Testimonials />
    </>
  )
}

export default TestimonialsPage
