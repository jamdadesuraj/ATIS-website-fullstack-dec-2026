'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardFooter, CardTitle, Col, Row } from 'react-bootstrap'
import Swal from 'sweetalert2'
import { toast } from 'react-toastify'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { ICareerForm, useDeleteCareerFormMutation, useGetCareerFormQuery } from '@/store/careerForm'

const HEADERS = [
  'Sr. No.',
  'Full Name',
  'Job Title',
  'Email',
  'Phone',
  'Location',
  'Experience',
  'Current CTC',
  'Expected CTC',
  'Notice Period',
  'Links',
  'Resume',
  'Message',
  'Date',
  'Action',
]

const jobName = (item: ICareerForm) => item.jobTitle?.title?.en ?? 'Job removed'

const formatDate = (value?: string) => {
  const date = new Date(value ?? '')
  if (Number.isNaN(date.getTime())) return '-'

  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

const confirmDelete = async (text: string) => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete',
    confirmButtonColor: '#dc3545',
  })
  return result.isConfirmed
}

const JobEnquires = () => {
  const { data = [], isLoading, isError, refetch } = useGetCareerFormQuery()
  const [deleteApplication, { isLoading: isDeleting }] = useDeleteCareerFormMutation()

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const query = search.trim().toLowerCase()
  const filtered = data.filter((item) =>
    [item.fullName, jobName(item), item.emailAddress, item.phone, item.currentLocation, item.totalExperience, item.noticPeriod, item.message].some(
      (value) => value?.toLowerCase().includes(query),
    ),
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const currentPage = Math.min(page, totalPages) // stays valid after deletes
  const start = (currentPage - 1) * perPage
  const rows = filtered.slice(start, start + perPage)
  const rowIds = rows.map((item) => item._id)
  const allSelected = rowIds.length > 0 && rowIds.every((id) => selectedIds.includes(id))

  // drop selections that are hidden by a new search or page
  useEffect(() => {
    setSelectedIds([])
  }, [search, page, perPage])

  const toggle = (ids: string[], checked: boolean) => {
    setSelectedIds((prev) => (checked ? [...new Set([...prev, ...ids])] : prev.filter((id) => !ids.includes(id))))
  }

  const remove = async (ids: string[]) => {
    const text = ids.length === 1 ? 'Delete this application?' : `Delete ${ids.length} applications?`
    if (!(await confirmDelete(text))) return

    const results = await Promise.allSettled(ids.map((id) => deleteApplication(id).unwrap()))
    const failed = results.filter((r) => r.status === 'rejected').length

    toggle(ids, false)
    if (ids.length > failed) toast.success(`${ids.length - failed} deleted successfully`)
    if (failed) toast.error(`${failed} could not be deleted`)
    // the list refetches automatically (tags)
  }

  if (isLoading) {
    return (
      <div className="py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="alert alert-danger d-flex justify-content-between align-items-center">
        <span>Failed to load job applications.</span>
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => refetch()}>
          Retry
        </button>
      </div>
    )
  }

  return (
    <Row>
      <Col xl={12}>
        <Card>
          <div className="card-header d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <CardTitle as="h4" className="mb-1">
                Job Applications
              </CardTitle>
              <small className="text-muted">Total {filtered.length} applications</small>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              {selectedIds.length > 0 && (
                <button type="button" className="btn btn-danger btn-sm" disabled={isDeleting} onClick={() => remove(selectedIds)}>
                  Delete Selected ({selectedIds.length})
                </button>
              )}
              <select
                aria-label="Items per page"
                className="form-select form-select-sm"
                style={{ width: 80 }}
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value))
                  setPage(1)
                }}>
                {[5, 10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <input
                type="search"
                className="form-control form-control-sm w-auto"
                placeholder="Search applications..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
              />
            </div>
          </div>

          <CardBody>
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="bg-light-subtle">
                  <tr>
                    <th className="text-center">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        aria-label="Select all on this page"
                        checked={allSelected}
                        onChange={(e) => toggle(rowIds, e.target.checked)}
                      />
                    </th>
                    {HEADERS.map((header) => (
                      <th key={header} className="text-nowrap">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={HEADERS.length + 1} className="text-center py-4">
                        {search ? 'No matching applications found' : 'No applications yet'}
                      </td>
                    </tr>
                  )}

                  {rows.map((item, index) => (
                    <tr key={item._id}>
                      <td className="text-center">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          aria-label={`Select ${item.fullName}`}
                          checked={selectedIds.includes(item._id)}
                          onChange={(e) => toggle([item._id], e.target.checked)}
                        />
                      </td>
                      <td>{start + index + 1}</td>
                      <td className="text-nowrap">{item.fullName}</td>
                      <td className="text-nowrap">{jobName(item)}</td>
                      <td>
                        <a href={`mailto:${item.emailAddress}`}>{item.emailAddress}</a>
                      </td>
                      <td className="text-nowrap">{item.phone}</td>
                      <td>{item.currentLocation}</td>
                      <td className="text-nowrap">{item.totalExperience}</td>
                      <td>{item.currentCTC ? `${item.currentCTC} LPA` : '-'}</td>
                      <td>{item.expectedCTC ? `${item.expectedCTC} LPA` : '-'}</td>
                      <td className="text-nowrap">{item.noticPeriod}</td>
                      <td className="text-nowrap">
                        {item.linkdin && (
                          <a href={item.linkdin} target="_blank" rel="noopener noreferrer" className="me-2">
                            LinkedIn
                          </a>
                        )}
                        {item.portfolio && (
                          <a href={item.portfolio} target="_blank" rel="noopener noreferrer">
                            Portfolio
                          </a>
                        )}
                        {!item.linkdin && !item.portfolio && '-'}
                      </td>
                      <td>
                        <a href={item.resume} target="_blank" rel="noopener noreferrer" className="btn btn-soft-primary btn-sm">
                          Download
                        </a>
                      </td>
                      <td style={{ minWidth: 220, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{item.message || '-'}</td>
                      <td className="text-nowrap">{formatDate(item.createdAt)}</td>
                      <td className="text-center">
                        <button
                          type="button"
                          className="btn btn-soft-danger btn-sm"
                          aria-label={`Delete application from ${item.fullName}`}
                          disabled={isDeleting}
                          onClick={() => remove([item._id])}>
                          <IconifyIcon icon="solar:trash-bin-minimalistic-2-bold" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>

          {filtered.length > 0 && (
            <CardFooter className="border-top d-flex justify-content-between align-items-center flex-wrap gap-3">
              <span className="text-muted small">
                Showing {start + 1} to {start + rows.length} of {filtered.length} entries
              </span>
              <div className="d-flex align-items-center gap-2">
                <button type="button" className="btn btn-sm btn-light" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
                  Previous
                </button>
                <span className="small">
                  Page {currentPage} of {totalPages}
                </span>
                <button type="button" className="btn btn-sm btn-light" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}>
                  Next
                </button>
              </div>
            </CardFooter>
          )}
        </Card>
      </Col>
    </Row>
  )
}

export default JobEnquires
