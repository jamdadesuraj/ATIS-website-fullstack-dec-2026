/* eslint-disable react-hooks/exhaustive-deps */
'use client'

import React, { useEffect, useState } from 'react'
import { Button, Card, CardBody, Col, Form, Modal, Row, Spinner } from 'react-bootstrap'
import { toast } from 'react-toastify'
import {
  useAddCareerPostMutation,
  useCreateCareerMutation,
  useDeleteCareerPostMutation,
  useGetCareersQuery,
  useUpdateCareerMutation,
  useUpdateCareerPostMutation,
} from '@/store/careerApi'
import type { CareerStatus, ICareer, ILocalizedText } from '@/store/careerApi'

const SECTION_FIELDS = [
  ['title', 'Title'],
  ['highlightText', 'Highlight text'],
  ['subTitle', 'Sub-title'],
] as const

// [key, label, multiline]
const JOB_FIELDS = [
  ['jobTitle', 'Job title'],
  ['category', 'Category'],
  ['location', 'Location'],
  ['jobType', 'Job type'],
  ['experience', 'Experience'],
  ['salaryRange', 'Salary range'],
  ['openings', 'Openings'],
  ['shortDesc', 'Short description', true],
  ['role', 'Role', true],
  ['responsibilities', 'Responsibilities', true],
  ['requirements', 'Requirements', true],
] as const

const LISTS = [
  ['Skills', 'Skill'],
  ['whatWeOffer', 'Offer'],
] as const

type SectionKey = (typeof SECTION_FIELDS)[number][0]
type JobKey = (typeof JOB_FIELDS)[number][0]
type SectionForm = Record<SectionKey, ILocalizedText>
type JobForm = {
  id?: string
  text: Record<JobKey, ILocalizedText>
  Skills: ILocalizedText[]
  whatWeOffer: ILocalizedText[]
  status: CareerStatus
  img: string
  file: File | null
}

const toText = (v?: ILocalizedText): ILocalizedText => ({ en: v?.en ?? '', ar: v?.ar ?? '' })

const toSection = (s?: Partial<SectionForm>) => Object.fromEntries(SECTION_FIELDS.map(([k]) => [k, toText(s?.[k])])) as SectionForm

const toJob = (job?: ICareer): JobForm => ({
  id: job?._id,
  text: Object.fromEntries(JOB_FIELDS.map(([k]) => [k, toText(job?.[k])])) as JobForm['text'],
  Skills: job?.Skills?.map((s) => toText(s.lable)) ?? [toText()],
  whatWeOffer: job?.whatWeOffer?.map((s) => toText(s.lable)) ?? [toText()],
  status: job?.status ?? 'active',
  img: job?.img ?? '',
  file: null,
})

const appendText = (data: FormData, key: string, value: ILocalizedText) => {
  data.append(`${key}[en]`, value.en.trim())
  data.append(`${key}[ar]`, value.ar.trim())
}

const errorMessage = (error: any) => error?.data?.message || 'Something went wrong'

type PairProps = {
  label: string
  value: ILocalizedText
  onChange: (value: ILocalizedText) => void
  area?: boolean
  min?: number
}

// English and Arabic side by side
const Pair = ({ label, value, onChange, area, min = 1 }: PairProps) => (
  <Row className="g-2 mb-3">
    {(['en', 'ar'] as const).map((lang) => {
      const handleChange = (e: { target: { value: string } }) => onChange({ ...value, [lang]: e.target.value })

      return (
        <Col md={6} key={lang}>
          <Form.Label className="small text-muted mb-1">
            {label} ({lang === 'en' ? 'English' : 'العربية'})
          </Form.Label>

          {/* two separate branches so `rows` only exists on the textarea */}
          {area ? (
            <Form.Control
              as="textarea"
              rows={3}
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              required
              minLength={min}
              value={value[lang]}
              onChange={handleChange}
            />
          ) : (
            <Form.Control type="text" dir={lang === 'ar' ? 'rtl' : 'ltr'} required minLength={min} value={value[lang]} onChange={handleChange} />
          )}
        </Col>
      )
    })}
  </Row>
)

const Career = () => {
  const { data: list, isLoading, isError, refetch } = useGetCareersQuery()
  const [createSection, { isLoading: creating }] = useCreateCareerMutation()
  const [updateSection, { isLoading: updating }] = useUpdateCareerMutation()
  const [addJob, { isLoading: adding }] = useAddCareerPostMutation()
  const [updateJob, { isLoading: editing }] = useUpdateCareerPostMutation()
  const [deleteJob, { isLoading: deleting }] = useDeleteCareerPostMutation()

  const section = list?.[0]
  const jobs = section?.careerList ?? []

  const [heading, setHeading] = useState<SectionForm>(() => toSection())
  const [job, setJob] = useState<JobForm | null>(null) // open = add / edit modal
  const [toDelete, setToDelete] = useState<ICareer | null>(null)
  const [preview, setPreview] = useState('')

  // sync only when a different section loads, so job changes don't wipe unsaved typing
  useEffect(() => {
    if (section) setHeading(toSection(section))
  }, [section?._id])

  useEffect(() => {
    if (!job?.file) return setPreview(job?.img ?? '')
    const url = URL.createObjectURL(job.file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [job?.file, job?.img])

  const patchJob = (patch: Partial<JobForm>) => setJob((prev) => prev && { ...prev, ...patch })

  const saveSection = async (e: React.FormEvent) => {
    e.preventDefault()
    const data = new FormData()
    SECTION_FIELDS.forEach(([key]) => appendText(data, key, heading[key]))

    try {
      if (section) await updateSection({ id: section._id, data }).unwrap()
      else await createSection(data).unwrap()
      toast.success('Section saved')
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  const saveJob = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!job || !section) return

    const data = new FormData()
    JOB_FIELDS.forEach(([key]) => appendText(data, key, job.text[key]))
    LISTS.forEach(([key]) => job[key].forEach((item, i) => appendText(data, `${key}[${i}][lable]`, item)))
    data.append('status', job.status)
    if (job.file) data.append('img', job.file)
    else if (job.id && !job.img) data.append('img', '') // image removed

    try {
      if (job.id) await updateJob({ id: section._id, careerId: job.id, data }).unwrap()
      else await addJob({ id: section._id, data }).unwrap()
      toast.success(job.id ? 'Job updated' : 'Job added')
      setJob(null)
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  const confirmDelete = async () => {
    if (!section || !toDelete) return
    try {
      await deleteJob({ id: section._id, careerId: toDelete._id }).unwrap()
      toast.success('Job deleted')
      setToDelete(null)
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  if (isLoading)
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    )

  if (isError && !list)
    return (
      <div className="text-center py-5">
        <p>Careers could not be loaded.</p>
        <Button onClick={refetch}>Try again</Button>
      </div>
    )

  return (
    <>
      {/* TOP: SECTION HEADING */}
      <Card className="border-0 shadow-sm rounded-4">
        <CardBody className="p-4">
          <h4 className="mb-3">Career section heading</h4>
          <Form onSubmit={saveSection}>
            {SECTION_FIELDS.map(([key, label]) => (
              <Pair key={key} label={label} min={2} value={heading[key]} onChange={(v) => setHeading((prev) => ({ ...prev, [key]: v }))} />
            ))}
            <div className="text-end">
              <Button type="submit" disabled={creating || updating}>
                {creating || updating ? 'Saving...' : 'Save heading'}
              </Button>
            </div>
          </Form>
        </CardBody>
      </Card>

      {/* BOTTOM: JOB LIST */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">
          Open positions <span className="badge bg-primary-subtle text-primary rounded-pill">{jobs.length}</span>
        </h4>
        <Button disabled={!section} onClick={() => setJob(toJob())}>
          Add job
        </Button>
      </div>

      {jobs.length === 0 && (
        <div className="text-center text-muted border rounded-4 p-5 mb-3" style={{ borderStyle: 'dashed' }}>
          {section ? 'No jobs yet. Use "Add job" to post the first one.' : 'Save the section heading first, then add jobs.'}
        </div>
      )}

      {jobs.map((item) => (
        <Card key={item._id} className="border-0 shadow-sm rounded-4 mb-3">
          <CardBody className="d-flex flex-wrap align-items-center gap-3">
            {item.img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.img} alt="" width={72} height={72} className="rounded-3" style={{ objectFit: 'cover' }} />
            ) : (
              <div
                className="rounded-3 bg-primary-subtle text-primary d-flex align-items-center justify-content-center fs-3"
                style={{ width: 72, height: 72 }}>
                {item.jobTitle.en.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="grow">
              <h5 className="mb-1">{item.jobTitle.en}</h5>
              <div className="text-muted small mb-2" dir="rtl" style={{ width: 'fit-content' }}>
                {item.jobTitle.ar}
              </div>
              <div className="d-flex flex-wrap gap-2">
                {[item.category.en, item.location.en, item.jobType.en, item.experience.en].map((tag, i) => (
                  <span key={i} className="badge bg-light text-dark fw-normal">
                    {tag}
                  </span>
                ))}
                <span className={`badge ${item.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>
                  {item.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            <div className="d-flex gap-2">
              <Button size="sm" variant="outline-primary" onClick={() => setJob(toJob(item))}>
                Edit
              </Button>
              <Button size="sm" variant="outline-danger" onClick={() => setToDelete(item)}>
                Delete
              </Button>
            </div>
          </CardBody>
        </Card>
      ))}

      {/* ADD / EDIT */}
      <Modal show={!!job} onHide={() => setJob(null)} size="xl" backdrop="static">
        {job && (
          <Form onSubmit={saveJob}>
            <Modal.Header closeButton>
              <Modal.Title>{job.id ? 'Edit job' : 'Add job'}</Modal.Title>
            </Modal.Header>

            <Modal.Body>
              <Row className="g-3 mb-3">
                <Col md={8}>
                  <Form.Label>Image (optional)</Form.Label>
                  <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => patchJob({ file: e.target.files?.[0] ?? null })}
                  />
                  {preview && (
                    <div className="d-flex align-items-end gap-2 mt-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={preview} alt="Preview" height={90} className="rounded-3" />
                      {!job.file && (
                        <Button size="sm" variant="link" className="text-danger" onClick={() => patchJob({ img: '' })}>
                          Remove image
                        </Button>
                      )}
                    </div>
                  )}
                </Col>
                <Col md={4}>
                  <Form.Label>Status</Form.Label>
                  <Form.Select value={job.status} onChange={(e) => patchJob({ status: e.target.value as CareerStatus })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </Form.Select>
                </Col>
              </Row>

              {JOB_FIELDS.map(([key, label, area]) => (
                <Pair key={key} label={label} area={area} value={job.text[key]} onChange={(v) => patchJob({ text: { ...job.text, [key]: v } })} />
              ))}

              {LISTS.map(([key, label]) => (
                <div key={key} className="bg-light rounded-3 p-3 mb-3">
                  {job[key].map((item, index) => (
                    <div key={index} className="d-flex align-items-center gap-2">
                      <div className="grow">
                        <Pair
                          label={`${label} ${index + 1}`}
                          value={item}
                          onChange={(v) => patchJob({ [key]: job[key].map((x, i) => (i === index ? v : x)) })}
                        />
                      </div>
                      {job[key].length > 1 && (
                        <Button
                          size="sm"
                          variant="outline-danger"
                          aria-label={`Remove ${label} ${index + 1}`}
                          onClick={() => patchJob({ [key]: job[key].filter((_, i) => i !== index) })}>
                          ×
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button size="sm" variant="outline-primary" onClick={() => patchJob({ [key]: [...job[key], toText()] })}>
                    Add {label.toLowerCase()}
                  </Button>
                </div>
              ))}
            </Modal.Body>

            <Modal.Footer>
              <Button variant="light" onClick={() => setJob(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={adding || editing}>
                {adding || editing ? 'Saving...' : 'Save job'}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>

      {/* DELETE CONFIRMATION */}
      <Modal show={!!toDelete} onHide={() => setToDelete(null)} centered>
        <Modal.Body className="text-center p-4">
          <h5>Delete &quot;{toDelete?.jobTitle.en}&quot;?</h5>
          <p className="text-muted">This cannot be undone.</p>
          <div className="d-flex justify-content-center gap-2">
            <Button variant="light" onClick={() => setToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" disabled={deleting} onClick={confirmDelete}>
              {deleting ? 'Deleting...' : 'Delete job'}
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  )
}

export default Career
