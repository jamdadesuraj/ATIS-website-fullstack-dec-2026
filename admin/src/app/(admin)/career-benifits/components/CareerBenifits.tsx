'use client'

import React, { useEffect, useState } from 'react'
import { Button, Card, CardBody, Col, Form, Modal, Row, Spinner } from 'react-bootstrap'
import Swal from 'sweetalert2'
import { toast } from 'react-toastify'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useCreateCareerBenifitsMutation, useGetCareerBenifitsQuery, useUpdateCareerBenifitsMutation } from '@/store/careerBenifitsApi'
import type { IBenefit, ILocalizedText } from '@/store/careerBenifitsApi'

const HEADING_FIELDS = [
  ['title', 'Title'],
  ['highlightText', 'Highlight text'],
  ['subTitle', 'Sub-title'],
] as const

type Heading = Record<(typeof HEADING_FIELDS)[number][0], ILocalizedText>

const toText = (v?: ILocalizedText): ILocalizedText => ({ en: v?.en ?? '', ar: v?.ar ?? '' })
const toHeading = (s?: Partial<Heading>) => Object.fromEntries(HEADING_FIELDS.map(([k]) => [k, toText(s?.[k])])) as Heading
const emptyBenefit = (): IBenefit => ({ icon: '', title: toText(), subTitle: toText(), status: 'active' })

// English and Arabic side by side
const Pair = ({ label, value, onChange }: { label: string; value: ILocalizedText; onChange: (v: ILocalizedText) => void }) => (
  <Row className="g-2 mb-3">
    {(['en', 'ar'] as const).map((lang) => (
      <Col md={6} key={lang}>
        <Form.Label className="small text-muted mb-1">
          {label} ({lang === 'en' ? 'English' : 'العربية'})
        </Form.Label>
        <Form.Control
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          required
          minLength={2}
          value={value[lang]}
          onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
        />
      </Col>
    ))}
  </Row>
)

const CareerBenifits = () => {
  const { data: list, isLoading, isError, refetch } = useGetCareerBenifitsQuery()
  const [createSection, { isLoading: creating }] = useCreateCareerBenifitsMutation()
  const [updateSection, { isLoading: updating }] = useUpdateCareerBenifitsMutation()

  const section = list?.[0]
  const benefits = section?.featuresList ?? []
  const busy = creating || updating

  const [heading, setHeading] = useState<Heading>(() => toHeading())
  // index -1 = adding a new benefit
  const [editor, setEditor] = useState<{ index: number; value: IBenefit } | null>(null)

  useEffect(() => {
    if (section) setHeading(toHeading(section))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section?._id])

  const isHeadingComplete = Object.values(heading).every((v) => v.en.trim().length >= 2 && v.ar.trim().length >= 2)

  const run = async (request: () => Promise<unknown>, message: string) => {
    try {
      await request()
      toast.success(message)
      return true
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
      return false
    }
  }

  const saveList = (featuresList: IBenefit[], message: string) =>
    run(() => updateSection({ id: section!._id, data: { featuresList } }).unwrap(), message)

  const saveHeading = (e: React.FormEvent) => {
    e.preventDefault()
    if (section) run(() => updateSection({ id: section._id, data: heading }).unwrap(), 'Heading saved')
  }

  const openAdd = () => {
    if (!section && !isHeadingComplete) return toast.warning('Fill in the section heading first')
    setEditor({ index: -1, value: emptyBenefit() })
  }

  const saveBenefit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editor) return

    const { index, value } = editor
    const next = index < 0 ? [...benefits, value] : benefits.map((b, i) => (i === index ? value : b))

    // the first benefit creates the section together with the heading
    const saved = section
      ? await saveList(next, 'Benefit saved')
      : await run(() => createSection({ ...heading, featuresList: next }).unwrap(), 'Section created')

    if (saved) setEditor(null)
  }

  const removeBenefit = async (index: number) => {
    const result = await Swal.fire({
      title: 'Delete this benefit?',
      text: benefits[index].title.en,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      confirmButtonColor: '#dc3545',
    })
    if (result.isConfirmed)
      saveList(
        benefits.filter((_, i) => i !== index),
        'Benefit deleted',
      )
  }

  const toggleStatus = (index: number) =>
    saveList(
      benefits.map((b, i) => (i === index ? { ...b, status: b.status === 'active' ? 'inactive' : 'active' } : b)),
      'Status updated',
    )

  const patch = (value: Partial<IBenefit>) => setEditor((prev) => prev && { ...prev, value: { ...prev.value, ...value } })

  if (isLoading)
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    )

  if (isError && !list)
    return (
      <div className="text-center py-5">
        <p>Career benefits could not be loaded.</p>
        <Button onClick={refetch}>Try again</Button>
      </div>
    )

  return (
    <>
      <Card className="border-0 shadow-sm rounded-4">
        <CardBody className="p-4">
          <h4 className="mb-3">Benefits section heading</h4>
          <Form onSubmit={saveHeading}>
            {HEADING_FIELDS.map(([key, label]) => (
              <Pair key={key} label={label} value={heading[key]} onChange={(v) => setHeading((prev) => ({ ...prev, [key]: v }))} />
            ))}
            <div className="d-flex justify-content-end align-items-center gap-3">
              {!section && <span className="small text-muted">The heading is saved with your first benefit.</span>}
              <Button type="submit" disabled={!section || busy}>
                Save heading
              </Button>
            </div>
          </Form>
        </CardBody>
      </Card>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">
          Benefits <span className="badge bg-primary-subtle text-primary rounded-pill">{benefits.length}</span>
        </h4>
        <Button onClick={openAdd}>Add benefit</Button>
      </div>

      {benefits.length === 0 && <p className="text-center text-muted border rounded-4 p-5">No benefits yet. Add the first one.</p>}

      <Row className="g-3 mb-3">
        {benefits.map((benefit, index) => (
          <Col md={6} xl={4} key={index}>
            <Card className={`h-100 border-0 shadow-sm rounded-4 mb-0 ${benefit.status === 'inactive' ? 'opacity-75' : ''}`}>
              <CardBody className="d-flex flex-column p-4">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div
                    className="rounded-3 bg-primary-subtle text-primary d-flex align-items-center justify-content-center fs-3"
                    style={{ width: 52, height: 52 }}>
                    <IconifyIcon icon={benefit.icon || 'solar:gift-bold-duotone'} />
                  </div>
                  <Form.Check
                    type="switch"
                    id={`status-${index}`}
                    label={benefit.status === 'active' ? 'Active' : 'Inactive'}
                    checked={benefit.status === 'active'}
                    disabled={busy}
                    onChange={() => toggleStatus(index)}
                  />
                </div>

                <h5 className="mb-1">{benefit.title.en}</h5>
                <p className="text-muted mb-2">{benefit.subTitle.en}</p>
                <div dir="rtl" className="small text-muted border-top pt-2 mb-3">
                  <strong className="d-block">{benefit.title.ar}</strong>
                  {benefit.subTitle.ar}
                </div>

                <div className="d-flex gap-2 mt-auto">
                  <Button size="sm" variant="outline-primary" onClick={() => setEditor({ index, value: { ...benefit } })}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline-danger"
                    disabled={busy || benefits.length === 1}
                    title={benefits.length === 1 ? 'At least one benefit is required' : undefined}
                    onClick={() => removeBenefit(index)}>
                    Delete
                  </Button>
                </div>
              </CardBody>
            </Card>
          </Col>
        ))}
      </Row>

      <Modal show={!!editor} onHide={() => setEditor(null)} size="lg" centered backdrop="static">
        {editor && (
          <Form onSubmit={saveBenefit}>
            <Modal.Header closeButton>
              <Modal.Title>{editor.index < 0 ? 'Add benefit' : 'Edit benefit'}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Form.Label>Icon (optional)</Form.Label>
              <div className="d-flex align-items-center gap-2 mb-3">
                <span className="fs-3 text-primary">
                  <IconifyIcon icon={editor.value.icon || 'solar:gift-bold-duotone'} />
                </span>
                <Form.Control
                  placeholder="e.g. solar:health-bold-duotone"
                  value={editor.value.icon ?? ''}
                  onChange={(e) => patch({ icon: e.target.value })}
                />
              </div>

              <Pair label="Title" value={editor.value.title} onChange={(title) => patch({ title })} />
              <Pair label="Sub-title" value={editor.value.subTitle} onChange={(subTitle) => patch({ subTitle })} />

              <Form.Label>Status</Form.Label>
              <Form.Select value={editor.value.status} onChange={(e) => patch({ status: e.target.value as IBenefit['status'] })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Form.Select>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="light" onClick={() => setEditor(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? 'Saving...' : 'Save benefit'}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>
    </>
  )
}

export default CareerBenifits
