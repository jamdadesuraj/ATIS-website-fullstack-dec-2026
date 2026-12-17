'use client'

import { useState } from 'react'
import { Card, CardBody, CardFooter, CardTitle, Col, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useDeleteContactMutation, useGetContactQuery } from '@/store/contactApi'
// Check that these two hook names match the exports in your slices
import { useGetServicesQuery } from '@/store/servicesApi'
import { useGetProductsQuery } from '@/store/productsApi'
import Swal from 'sweetalert2'
import { toast } from 'react-toastify'

const ITEMS_PER_PAGE = 10

// Keys checked, in order, to find a service / product name
const NAME_KEYS = ['name', 'title', 'serviceName', 'productName', 'heading', 'label']

// A name can be plain text or { en, ar }
const pickText = (value: unknown): string => {
  if (typeof value === 'string') return value.trim()
  if (value && typeof value === 'object') {
    const text = value as { en?: string; ar?: string }
    return text.en?.trim() || text.ar?.trim() || ''
  }
  return ''
}

// Finds the array in a plain array or in { data | items | docs | results }
const pickArray = (value: unknown): unknown[] => {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    for (const key of ['data', 'items', 'docs', 'results', 'services', 'products']) {
      const found = obj[key]
      if (found) {
        const list = pickArray(found)
        if (list.length) return list
      }
    }
  }
  return []
}

// Name of a catalog item: plain text or { en, ar }
const nameOf = (item: unknown) => {
  if (!item || typeof item !== 'object') return ''
  const record = item as Record<string, unknown>

  for (const key of NAME_KEYS) {
    const text = pickText(record[key])
    if (text) return text
  }
  return ''
}

// { _id: name } from the full services / products list
const toNameMap = (response: unknown) => {
  const map: Record<string, string> = {}

  for (const item of pickArray(response)) {
    const id = (item as { _id?: string })?._id
    const name = nameOf(item)
    if (id && name) map[id] = name
  }
  return map
}

// The enquiry only carries { _id, id, ... } for its service / product,
// so use its own name if it has one, else look the name up by id.
const getName = (ref: unknown, names: Record<string, string>) => {
  if (!ref) return '—'

  const id = typeof ref === 'string' ? ref : (ref as { _id?: string })._id

  return nameOf(ref) || (id ? names[id] : '') || '—'
}

// The backend already sends createdAt as "16/12/2026, 2:54:50 pm" (day first).
// Show that text as it is, and format real ISO dates.
const formatDate = (value?: string) => {
  if (!value) return '—'
  if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(value)) return value

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

const ContactEnquiries = () => {
  const [currentPage, setCurrentPage] = useState(1)

  const { data: contactData = [], isLoading, isError, refetch } = useGetContactQuery()
  const [deleteEnquiry, { isLoading: isDeleting }] = useDeleteContactMutation()
  const servicesQuery = useGetServicesQuery()
  const productsQuery = useGetProductsQuery()

  const serviceNames = toNameMap(servicesQuery.data)
  const productNames = toNameMap(productsQuery.data)

  // pagination
  const totalPages = Math.max(1, Math.ceil(contactData.length / ITEMS_PER_PAGE))
  // stay in range when the last row on the last page is deleted
  const page = Math.min(currentPage, totalPages)
  const startIndex = (page - 1) * ITEMS_PER_PAGE
  const currentItems = contactData.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  // SINGLE DELETE
  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this enquiry?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    })

    if (!result.isConfirmed) return

    try {
      await deleteEnquiry(id).unwrap()
      toast.success('Enquiry deleted successfully')
    } catch (error) {
      console.error(error)
      toast.error('Something went wrong')
    }
  }

  if (isLoading) return <div className="text-center py-5">Loading...</div>

  if (isError)
    return (
      <div className="text-center py-5">
        <p>Could not load enquiries.</p>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    )

  return (
    <Row>
      <Col xl={12}>
        <Card>
          <div className="d-flex card-header justify-content-between align-items-center">
            <CardTitle as="h4">All Enquiries List</CardTitle>
          </div>

          <CardBody>
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="bg-light-subtle">
                  <tr>
                    <th className="text-nowrap">Sr No.</th>
                    <th className="text-nowrap">Full Name</th>
                    <th className="text-nowrap">Email Address</th>
                    <th className="text-nowrap">Phone</th>
                    <th className="text-nowrap">Service</th>
                    <th className="text-nowrap">Product</th>
                    <th className="text-nowrap">Message</th>
                    <th className="text-nowrap">Date</th>
                    <th className="text-nowrap">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {currentItems.length ? (
                    currentItems.map((item, idx) => (
                      <tr key={item._id}>
                        <td className="text-nowrap">{startIndex + idx + 1}</td>

                        <td className="text-nowrap">{item.fullName}</td>
                        <td className="text-nowrap">
                          <a href={`mailto:${item.emailAddress}`}>{item.emailAddress}</a>
                        </td>
                        <td className="text-nowrap">{item.phone}</td>
                        <td className="text-nowrap">{getName(item.services, serviceNames)}</td>
                        <td className="text-nowrap">{getName(item.products, productNames)}</td>
                        <td dir="auto" className="text-break" style={{ minWidth: 240, whiteSpace: 'pre-line' }}>
                          {item.message}
                        </td>
                        <td className="text-nowrap">{formatDate(item.createdAt)}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-soft-danger btn-sm"
                            aria-label={`Delete enquiry from ${item.fullName}`}
                            disabled={isDeleting}
                            onClick={() => handleDelete(item._id)}>
                            <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={9} className="text-center">
                        No data found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardBody>

          <CardFooter className="border-top">
            <nav aria-label="Enquiry pages">
              <ul className="pagination justify-content-end mb-0">
                <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                  <button type="button" className="page-link" disabled={page === 1} onClick={() => setCurrentPage(page - 1)}>
                    Previous
                  </button>
                </li>

                {Array.from({ length: totalPages }, (_, index) => {
                  const pageNumber = index + 1

                  return (
                    <li key={pageNumber} className={`page-item ${page === pageNumber ? 'active' : ''}`}>
                      <button type="button" className="page-link" onClick={() => setCurrentPage(pageNumber)}>
                        {pageNumber}
                      </button>
                    </li>
                  )
                })}

                <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                  <button type="button" className="page-link" disabled={page === totalPages} onClick={() => setCurrentPage(page + 1)}>
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          </CardFooter>
        </Card>
      </Col>
    </Row>
  )
}

export default ContactEnquiries
