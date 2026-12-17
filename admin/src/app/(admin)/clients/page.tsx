import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import OurClients from './components/OurClients'

export const metadata: Metadata = { title: 'Our Clients' }

const OurClientsPage = () => {
  return (
    <>
      <PageTItle title="Our Clients" />
      <OurClients />
    </>
  )
}

export default OurClientsPage
