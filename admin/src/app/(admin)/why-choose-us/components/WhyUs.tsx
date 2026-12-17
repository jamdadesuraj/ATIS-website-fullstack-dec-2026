'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { useCreateWhyChooseUsMutation, useGetWhyChooseUsQuery, useUpdateWhyChooseUsMutation } from '@/store/whyChooseUsApi'
import type { IFeature, ILocalizedText, IWhyChooseUsPayload } from '@/store/whyChooseUsApi'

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
const emptyFeature = (): IFeature => ({ icon: '', title: toText(), desc: toText() })
const emptyForm = (): IWhyChooseUsPayload => ({
  title: toText(),
  highlightText: toText(),
  subTitle: toText(),
  features: [emptyFeature()],
})

const isShort = (value: string) => value.trim().length < MIN_LENGTH

// true when something required for this language is missing / too short
const isLangIncomplete = (form: IWhyChooseUsPayload, lang: Lang) =>
  TEXT_FIELDS.some(({ field }) => isShort(form[field][lang])) || form.features.some((f) => isShort(f.title[lang]) || isShort(f.desc[lang]))

const WhyUs = () => {
  const { data: list, isLoading, isError } = useGetWhyChooseUsQuery()
  const [createWhyChooseUs, { isLoading: creating }] = useCreateWhyChooseUsMutation()
  const [updateWhyChooseUs, { isLoading: updating }] = useUpdateWhyChooseUsMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<IWhyChooseUsPayload>(emptyForm)

  // ============================================
  // LOAD EXISTING DATA
  // ============================================

  useEffect(() => {
    if (!item) return

    setForm({
      title: toText(item.title),
      highlightText: toText(item.highlightText),
      subTitle: toText(item.subTitle),
      features: (item.features ?? []).map((f) => ({
        icon: f.icon ?? '',
        title: toText(f.title),
        desc: toText(f.desc),
      })),
    })
  }, [item])

  // ============================================
  // HANDLERS
  // ============================================

  const setText = (field: TextField, lang: Lang, value: string) => {
    setForm((prev) => ({ ...prev, [field]: { ...prev[field], [lang]: value } }))
  }

  const addFeature = () => {
    setForm((prev) => ({ ...prev, features: [...prev.features, emptyFeature()] }))
  }

  const removeFeature = (index: number) => {
    setForm((prev) => ({ ...prev, features: prev.features.filter((_, i) => i !== index) }))
  }

  const updateFeature = (index: number, update: (feature: IFeature) => IFeature) => {
    setForm((prev) => ({ ...prev, features: prev.features.map((f, i) => (i === index ? update(f) : f)) }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)

    if (form.features.length === 0) {
      toast.error('Please add at least one feature')
      return
    }

    if (form.features.some((f) => !f.icon.trim())) {
      toast.error('Every feature needs an icon')
      return
    }

    // manual validation (native `required` can't focus inputs inside a hidden tab)
    const badLang = LANGS.find(({ lang }) => isLangIncomplete(form, lang))
    if (badLang) {
      setActiveLang(badLang.lang)
      toast.error(`Please complete all fields in the ${badLang.label} tab (min ${MIN_LENGTH} characters)`)
      return
    }

    const data: IWhyChooseUsPayload = {
      title: trimText(form.title),
      highlightText: trimText(form.highlightText),
      subTitle: trimText(form.subTitle),
      features: form.features.map((f) => ({
        icon: f.icon.trim(),
        title: trimText(f.title),
        desc: trimText(f.desc),
      })),
    }

    try {
      if (item) {
        await updateWhyChooseUs({ id: item._id, data }).unwrap()
        toast.success('Why Choose Us updated successfully')
      } else {
        await createWhyChooseUs(data).unwrap()
        toast.success('Why Choose Us created successfully')
      }

      setSubmitted(false)
      // list refetches automatically (tags) and the effect above re-syncs the form
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ============================================
  // RENDER
  // ============================================

  if (isLoading) return <div>Loading...</div>
  // don't show an empty "Create" form when the fetch failed
  if (isError && !list) return <div className="text-danger">Failed to load Why Choose Us. Please refresh.</div>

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

        {/* FEATURES */}
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h5 className="mb-0">Features</h5>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addFeature}>
            + Add feature
          </button>
        </div>

        {form.features.length === 0 && <p className="text-muted">No features added yet.</p>}

        {form.features.map((feature, index) => (
          <div key={index} className="border rounded p-3 mb-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <strong>Feature {index + 1}</strong>
              <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeFeature(index)}>
                Remove
              </button>
            </div>

            <Row>
              <Col md={4}>
                <div className="mb-3">
                  <label className="form-label">Icon (same for both languages)*</label>
                  <input
                    type="text"
                    className={`form-control ${submitted && !feature.icon.trim() ? 'is-invalid' : ''}`}
                    placeholder="e.g. solar:shield-check-broken"
                    value={feature.icon}
                    onChange={(e) => updateFeature(index, (f) => ({ ...f, icon: e.target.value }))}
                  />
                </div>
              </Col>
              <Col md={8}>
                <div className="mb-3">
                  <label className="form-label">Feature title ({label})*</label>
                  <input
                    type="text"
                    dir={dir}
                    className="form-control"
                    value={feature.title[lang]}
                    onChange={(e) => updateFeature(index, (f) => ({ ...f, title: { ...f.title, [lang]: e.target.value } }))}
                  />
                </div>
              </Col>
              <Col md={12}>
                <label className="form-label">Feature description ({label})*</label>
                <textarea
                  rows={2}
                  dir={dir}
                  className="form-control"
                  value={feature.desc[lang]}
                  onChange={(e) => updateFeature(index, (f) => ({ ...f, desc: { ...f.desc, [lang]: e.target.value } }))}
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
          <CardTitle as="h4">Why Choose Us</CardTitle>
        </CardHeader>

        <CardBody>
          {/* LANGUAGE TABS */}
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

export default WhyUs
