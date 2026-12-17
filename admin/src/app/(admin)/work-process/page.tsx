import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import WorkProcess from './components/WorkProcess'

export const metadata: Metadata = { title: 'Work Process' }

const WorkProcessPage = () => {
  return (
    <>
      <PageTItle title="Work Process" />
      <WorkProcess />
    </>
  )
}

export default WorkProcessPage
