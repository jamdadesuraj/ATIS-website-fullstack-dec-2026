'use client'

import { useState } from 'react'
import { Card, CardBody, CardFooter, CardTitle, Col, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useDeleteContactMutation, useGetContactQuery } from '@/store/contactApi'
import Swal from 'sweetalert2'
import { toast } from 'react-toastify'

const ITEMS_PER_PAGE = 10

// Subject keys saved by the website form -> label shown here.
// Keep in sync with the SUBJECTS list in the backend and in the website form.
const SUBJECT_LABELS: Record<string, string> = {
  'general-enquiry': 'General Enquiry',
  'product-enquiry': 'Product Enquiry',
  'service-enquiry': 'Service Enquiry',
  quotation: 'Request a Quotation',
  support: 'Support',
  partnership: 'Partnership',
  other: 'Other',
}

type Enquiry = {
  _id: string
  fullName?: string
  emailAddress?: string
  phone?: string
  subject?: string
  message?: string
  createdAt?: unknown
  [key: string]: unknown
}

// Keys tried first when hunting for the list inside a response object
const LIST_KEYS = ['data', 'items', 'docs', 'results', 'result', 'contacts', 'enquiries', 'list', 'rows', 'records']

// Finds the list in a plain array or anywhere inside a nested response object
const pickArray = (value: unknown, depth = 0): unknown[] => {
  if (Array.isArray(value)) return value
  if (!value || typeof value !== 'object' || depth > 4) return []

  const obj = value as Record<string, unknown>

  for (const key of LIST_KEYS) {
    const list = pickArray(obj[key], depth + 1)
    if (list.length) return list
  }
  for (const key of Object.keys(obj)) {
    const list = pickArray(obj[key], depth + 1)
    if (list.length) return list
  }
  return []
}

const subjectLabel = (value?: string) => {
  if (!value) return '—'
  return SUBJECT_LABELS[value] ?? value
}

// Mongo ObjectIds start with the creation time (seconds, 8 hex chars)
const dateFromObjectId = (id?: string): Date | null => {
  if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) return null
  return new Date(parseInt(id.slice(0, 8), 16) * 1000)
}

// Legacy backend text like "16/12/2026, 2:54:50 pm" (day first)
const LEGACY_DATE = /^\d{1,2}\/\d{1,2}\/\d{4}/

// Shows createdAt from an ISO string, a timestamp, a Date, or the older
// pre-formatted text. Falls back to the date inside the _id if createdAt is missing.
const formatDate = (value: unknown, id?: string) => {
  if (typeof value === 'string' && LEGACY_DATE.test(value.trim())) return value.trim()

  let date: Date | null = null

  if (value instanceof Date) date = value
  else if (typeof value === 'number') date = new Date(value)
  else if (typeof value === 'string' && value.trim()) date = new Date(value)

  if (!date || Number.isNaN(date.getTime())) date = dateFromObjectId(id)
  if (!date || Number.isNaN(date.getTime())) return '—'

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

  const { data: contactResponse, isLoading, isError, refetch } = useGetContactQuery()
  const [deleteEnquiry, { isLoading: isDeleting }] = useDeleteContactMutation()

  const contactData = pickArray(contactResponse) as Enquiry[]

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
                    <th className="text-nowrap">Subject</th>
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
                        <td className="text-nowrap">{subjectLabel(item.subject)}</td>
                        <td dir="auto" className="text-break" style={{ minWidth: 240, whiteSpace: 'pre-line' }}>
                          {item.message}
                        </td>
                        <td className="text-nowrap">{formatDate(item.createdAt, item._id)}</td>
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
                      <td colSpan={8} className="text-center">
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
