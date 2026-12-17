import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import WorkCluture from './components/WorkCluture'

export const metadata: Metadata = { title: 'Work Cluture' }

const WorkCluturePage = () => {
  return (
    <>
      <PageTItle title="Work Cluture" />
      <WorkCluture />
    </>
  )
}

export default WorkCluturePage
