'use client'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { Card, CardBody, Col, Row } from 'react-bootstrap'
import { stateData } from '../data'
import { StatType } from '../types'
import { useGetProductEnquiriesQuery } from '@/store/productEnquiriesApi'
import { useGetProductsQuery } from '@/store/productsApi'
import { useGetContactQuery } from '@/store/contactApi'
import { useGetCareerFormQuery } from '@/store/careerForm'
import { useGetServicesQuery } from '@/store/servicesApi'
import { useGetOurClientsQuery } from '@/store/ourClientsApi'
import { useGetTeamQuery } from '@/store/teamApi'
import { useGetAwardsQuery } from '@/store/awardsApi'

const StatsCard = ({ amount, icon, name, bg }: StatType) => (
  <Col md={4}>
    <Card className="overflow-hidden border-1" style={{ backgroundColor: bg }}>
      <CardBody>
        <Row className="align-items-center">
          <Col xs={5}>
            <div className="avatar-md bg-white bg-opacity-75 rounded flex-centered">
              <IconifyIcon icon={icon} className="fs-24" />
            </div>
          </Col>
          <Col xs={7} className="text-end">
            <p className="text-dark mb-1 text-truncate">{name}</p>
            <h4 className="text-dark mt-1 mb-0">{amount}</h4>
          </Col>
        </Row>
      </CardBody>
    </Card>
  </Col>
)

// number -> itself, array -> length,
// object (e.g. { data: [] }, { products: [] }, { team: [] }) -> length of the first array found in it
const countOf = (src: any): number => {
  if (typeof src === 'number') return src
  if (Array.isArray(src)) return src.length
  if (src && typeof src === 'object') {
    const list = Object.values(src).find(Array.isArray) as unknown[] | undefined
    if (list) return list.length
  }
  return 0
}

const Stats = () => {
  const { data: contacts, isLoading: loadingContacts } = useGetContactQuery()
  const { data: jobs, isLoading: loadingJobs } = useGetCareerFormQuery()
  const { data: productEnquiries, isLoading: loadingProductEnquiries } = useGetProductEnquiriesQuery()
  const { data: products, isLoading: loadingProducts } = useGetProductsQuery()
  const { data: services, isLoading: loadingServices } = useGetServicesQuery()
  const { data: clients, isLoading: loadingClients } = useGetOurClientsQuery()
  const { data: team, isLoading: loadingTeam } = useGetTeamQuery()
  const { data: awards, isLoading: loadingAwards } = useGetAwardsQuery()

  // keys must match `name` in data.ts
  const live: Record<string, { loading: boolean; value: number }> = {
    'Total Contact Enquiries': { loading: loadingContacts, value: countOf(contacts) },
    'Total Job Enquiries': { loading: loadingJobs, value: countOf(jobs) },
    'Total Product Enquiries': { loading: loadingProductEnquiries, value: countOf(productEnquiries) },
    'Total Products': { loading: loadingProducts, value: countOf(products) },
    'Total Services': { loading: loadingServices, value: countOf(services) },
    'Total Clients': { loading: loadingClients, value: countOf(clients) },
    'Total Team': { loading: loadingTeam, value: countOf(team) },
    'Total Awards': { loading: loadingAwards, value: countOf(awards) },
  }

  const cards = stateData.map((item) => {
    const entry = live[item.name]
    return { ...item, amount: entry ? (entry.loading ? '...' : entry.value.toLocaleString()) : item.amount }
  })

  return (
    <Col xxl={12}>
      <Row>
        <Col xs={12}>
          <div className="alert alert-primary text-truncate mb-3" role="alert">
            👋 Welcome to the Dashboard
          </div>
        </Col>
        {cards.map((item) => (
          <StatsCard key={item.name} {...item} />
        ))}
      </Row>
    </Col>
  )
}

export default Stats
