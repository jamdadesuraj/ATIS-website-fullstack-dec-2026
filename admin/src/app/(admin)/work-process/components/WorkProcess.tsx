'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { useCreateWorkProcessMutation, useGetWorkProcessQuery, useUpdateWorkProcessMutation } from '@/store/workProcessApi'
import type { ILocalizedText, IProcess, IWorkProcessPayload } from '@/store/workProcessApi'

type Lang = 'en' | 'ar'
type TextField = 'title' | 'highlightText' | 'subTitle'

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'العربية (Arabic)' },
]

const TEXT_FIELDS: { field: TextField; label: string }[] = [
  { field: 'title', label: 'Title' },
  { field: 'highlightText', label: 'Highlight Text' },
  { field: 'subTitle', label: 'Sub-Title' },
]

const MIN_LENGTH = 2

const toText = (value?: Partial<ILocalizedText>): ILocalizedText => ({ en: value?.en ?? '', ar: value?.ar ?? '' })
const trimText = (value: ILocalizedText): ILocalizedText => ({ en: value.en.trim(), ar: value.ar.trim() })
const emptyProcess = (): IProcess => ({ icon: '', title: toText(), subTitle: toText(), status: 'active' })
const emptyForm = (): IWorkProcessPayload => ({
  title: toText(),
  highlightText: toText(),
  subTitle: toText(),
  processList: [emptyProcess()],
})

const isShort = (value: string) => value.trim().length < MIN_LENGTH

// true when something required for this language is missing / too short
const isLangIncomplete = (form: IWorkProcessPayload, lang: Lang) =>
  TEXT_FIELDS.some(({ field }) => isShort(form[field][lang])) || form.processList.some((p) => isShort(p.title[lang]) || isShort(p.subTitle[lang]))

const WorkProcess = () => {
  const { data: list, isLoading, isError } = useGetWorkProcessQuery()
  const [createWorkProcess, { isLoading: creating }] = useCreateWorkProcessMutation()
  const [updateWorkProcess, { isLoading: updating }] = useUpdateWorkProcessMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<IWorkProcessPayload>(emptyForm)

  useEffect(() => {
    if (!item) return

    setForm({
      title: toText(item.title),
      highlightText: toText(item.highlightText),
      subTitle: toText(item.subTitle),
      processList: (item.processList ?? []).map((p) => ({
        icon: p.icon ?? '',
        title: toText(p.title),
        subTitle: toText(p.subTitle),
        status: p.status ?? 'active',
      })),
    })
  }, [item])

  // ============================================
  // HANDLERS
  // ============================================

  const setText = (field: TextField, lang: Lang, value: string) => {
    setForm((prev) => ({ ...prev, [field]: { ...prev[field], [lang]: value } }))
  }

  const addProcess = () => {
    setForm((prev) => ({ ...prev, processList: [...prev.processList, emptyProcess()] }))
  }

  const removeProcess = (index: number) => {
    setForm((prev) => ({ ...prev, processList: prev.processList.filter((_, i) => i !== index) }))
  }

  const updateProcess = (index: number, update: (process: IProcess) => IProcess) => {
    setForm((prev) => ({ ...prev, processList: prev.processList.map((p, i) => (i === index ? update(p) : p)) }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)

    if (form.processList.length === 0) {
      toast.error('Please add at least one process step')
      return
    }

    const badLang = LANGS.find(({ lang }) => isLangIncomplete(form, lang))
    if (badLang) {
      setActiveLang(badLang.lang)
      toast.error(`Please complete all fields in the ${badLang.label} tab (min ${MIN_LENGTH} characters)`)
      return
    }

    const data: IWorkProcessPayload = {
      title: trimText(form.title),
      highlightText: trimText(form.highlightText),
      subTitle: trimText(form.subTitle),
      processList: form.processList.map((p) => ({
        icon: p.icon?.trim() ?? '',
        title: trimText(p.title),
        subTitle: trimText(p.subTitle),
        status: p.status,
      })),
    }

    try {
      if (item) {
        await updateWorkProcess({ id: item._id, data }).unwrap()
        toast.success('Work Process updated successfully')
      } else {
        await createWorkProcess(data).unwrap()
        toast.success('Work Process created successfully')
      }
      setSubmitted(false)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ============================================
  // RENDER
  // ============================================

  if (isLoading) return <div>Loading...</div>
  if (isError && !list) return <div className="text-danger">Failed to load Work Process. Please refresh.</div>

  const busy = creating || updating

  const renderLangPane = (lang: Lang, label: string) => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr'

    return (
      <Tab.Pane eventKey={lang} key={lang}>
        <Row>
          {TEXT_FIELDS.map(({ field, label: fieldLabel }) => (
            <Col md={4} key={field}>
              <div className="mb-3">
                <label className="form-label">
                  {fieldLabel} ({label})*
                </label>
                <input
                  type="text"
                  dir={dir}
                  className="form-control"
                  value={form[field][lang]}
                  onChange={(e) => setText(field, lang, e.target.value)}
                />
              </div>
            </Col>
          ))}
        </Row>

        <div className="d-flex justify-content-between align-items-center mb-2">
          <h5 className="mb-0">Process Steps</h5>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addProcess}>
            + Add step
          </button>
        </div>

        {form.processList.length === 0 && <p className="text-muted">No steps added yet.</p>}

        {form.processList.map((step, index) => (
          <div key={index} className="border rounded p-3 mb-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <strong>Step {index + 1}</strong>
              <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeProcess(index)}>
                Remove
              </button>
            </div>

            <Row>
              <Col md={8}>
                <div className="mb-3">
                  <label className="form-label">Icon (optional, same for both languages)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. solar:magnifer-broken"
                    value={step.icon ?? ''}
                    onChange={(e) => updateProcess(index, (p) => ({ ...p, icon: e.target.value }))}
                  />
                </div>
              </Col>
              <Col md={4}>
                <div className="mb-3">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={step.status}
                    onChange={(e) => updateProcess(index, (p) => ({ ...p, status: e.target.value as IProcess['status'] }))}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </Col>
              <Col md={6}>
                <label className="form-label">Step title ({label})*</label>
                <input
                  type="text"
                  dir={dir}
                  className="form-control"
                  value={step.title[lang]}
                  onChange={(e) => updateProcess(index, (p) => ({ ...p, title: { ...p.title, [lang]: e.target.value } }))}
                />
              </Col>
              <Col md={6}>
                <label className="form-label">Step sub-title ({label})*</label>
                <input
                  type="text"
                  dir={dir}
                  className="form-control"
                  value={step.subTitle[lang]}
                  onChange={(e) => updateProcess(index, (p) => ({ ...p, subTitle: { ...p.subTitle, [lang]: e.target.value } }))}
                />
              </Col>
            </Row>
          </div>
        ))}
      </Tab.Pane>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle as="h4">Work Process</CardTitle>
        </CardHeader>

        <CardBody>
          <Tab.Container activeKey={activeLang} onSelect={(k) => k && setActiveLang(k as Lang)}>
            <Nav variant="tabs" className="mb-3">
              {LANGS.map(({ lang, label }) => (
                <Nav.Item key={lang}>
                  <Nav.Link eventKey={lang} className="d-flex align-items-center gap-2">
                    {label}
                    {submitted && isLangIncomplete(form, lang) && <span className="badge bg-danger">!</span>}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>

            <Tab.Content>{LANGS.map(({ lang, label }) => renderLangPane(lang, label))}</Tab.Content>
          </Tab.Container>

          <button type="submit" className="btn btn-primary w-100 mt-3" disabled={busy}>
            {busy ? 'Please wait...' : item ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default WorkProcess
