'use client'

import { useState } from 'react'
import { Card, CardBody, CardFooter, CardTitle, Col, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useDeleteContactMutation, useGetContactQuery } from '@/store/contactApi'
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

// `ref` is the populated service / product object.
// If the backend did not populate it (it is only an id string), there is no name to show.
const getName = (ref: unknown) => {
  if (!ref || typeof ref !== 'object') return '—'

  const item = ref as Record<string, unknown>

  for (const key of NAME_KEYS) {
    const text = pickText(item[key])
    if (text) return text
  }

  return '—'
}

// e.g. 16 Dec 2026, 02:30 pm
const formatDate = (value?: string) => {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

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
  console.log(contactData, 'contact')
  const [deleteEnquiry, { isLoading: isDeleting }] = useDeleteContactMutation()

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
                    <th>Sr No.</th>
                    <th>Date</th>
                    <th>Full Name</th>
                    <th>Email Address</th>
                    <th>Phone</th>
                    <th>Service</th>
                    <th>Product</th>
                    <th>Message</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {currentItems.length ? (
                    currentItems.map((item, idx) => (
                      <tr key={item._id}>
                        <td>{startIndex + idx + 1}</td>
                        <td className="text-nowrap">{formatDate(item.createdAt)}</td>
                        <td>{item.fullName}</td>
                        <td>
                          <a href={`mailto:${item.emailAddress}`}>{item.emailAddress}</a>
                        </td>
                        <td className="text-nowrap">{item.phone}</td>
                        <td>{getName(item.services)}</td>
                        <td>{getName(item.products)}</td>
                        <td dir="auto" className="text-break" style={{ minWidth: 240, whiteSpace: 'pre-line' }}>
                          {item.message}
                        </td>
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
