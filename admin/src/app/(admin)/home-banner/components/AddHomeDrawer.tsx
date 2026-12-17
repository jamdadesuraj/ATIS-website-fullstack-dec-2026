'use client'

import React, { useRef, useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import { Col, Row } from 'react-bootstrap'
import { useCreateHomeBannerMutation } from '@/store/homeBanner'

type Lang = 'en' | 'ar'

type LocalizedText = {
  en: string
  ar: string
}

type CounterItem = {
  value: string // shared by both languages, e.g. "500+"
  label: LocalizedText // e.g. "Software Developed" / Arabic
}

type TextKey = 'subTitle' | 'title' | 'highlightText' | 'shortDesc' | 'slidingText'

type FormState = {
  subTitle: LocalizedText
  title: LocalizedText
  highlightText: LocalizedText
  shortDesc: LocalizedText
  slidingText: LocalizedText
  counters: CounterItem[]
  status: 'active' | 'inactive'
  bgVideo: File | null
  bannerVideo: File | null
}

const MIN_LENGTH = 2
const MAX_COUNTERS = 4

const LANGS: { code: Lang; tab: string; name: string }[] = [
  { code: 'en', tab: 'English', name: 'English' },
  { code: 'ar', tab: 'العربية', name: 'Arabic' },
]

const TEXT_FIELDS: { key: TextKey; label: string; multiline: boolean; min: number; hint?: string }[] = [
  { key: 'subTitle', label: 'Sub-Title', multiline: false, min: MIN_LENGTH, hint: 'Small top text, e.g. AL THARWANEYA INTEGRATED SOLUTIONS' },
  { key: 'title', label: 'Title', multiline: false, min: MIN_LENGTH, hint: 'e.g. We Are Here to Grow Your Business' },
  { key: 'highlightText', label: 'Highlight Text', multiline: false, min: 1, hint: 'Coloured word after the title, e.g. Exponentially' },
  { key: 'shortDesc', label: 'Short Description', multiline: true, min: MIN_LENGTH },
  { key: 'slidingText', label: 'Sliding Text', multiline: false, min: MIN_LENGTH, hint: 'Big moving text at the bottom of the banner' },
]

const emptyCounter = (): CounterItem => ({ value: '', label: { en: '', ar: '' } })

const getInitialState = (): FormState => ({
  subTitle: { en: '', ar: '' },
  title: { en: '', ar: '' },
  highlightText: { en: '', ar: '' },
  shortDesc: { en: '', ar: '' },
  slidingText: { en: '', ar: '' },
  counters: Array.from({ length: MAX_COUNTERS }, emptyCounter),
  status: 'active',
  bgVideo: null,
  bannerVideo: null,
})

// A counter row counts only if the admin typed anything in it
const isCounterTouched = (c: CounterItem) => c.value.trim() !== '' || c.label.en.trim() !== '' || c.label.ar.trim() !== ''

const AddHomeDrawer = () => {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState<FormState>(getInitialState)
  const bgInputRef = useRef<HTMLInputElement>(null)
  const bannerInputRef = useRef<HTMLInputElement>(null)

  // Active language tab, and whether to flag incomplete tabs (after a submit attempt)
  const [lang, setLang] = useState<Lang>('en')
  const [showErrors, setShowErrors] = useState(false)

  const [createHomeBanner, { isLoading }] = useCreateHomeBannerMutation()

  const resetForm = () => {
    setFormData(getInitialState())
    setLang('en')
    setShowErrors(false)
    if (bgInputRef.current) bgInputRef.current.value = ''
    if (bannerInputRef.current) bannerInputRef.current.value = ''
  }

  // Is anything required missing in this language tab?
  const isTabIncomplete = (code: Lang) =>
    TEXT_FIELDS.some(({ key, min }) => formData[key][code].trim().length < min) ||
    formData.counters.some((c) => isCounterTouched(c) && (c.value.trim() === '' || c.label[code].trim().length < MIN_LENGTH))

  const handleTextChange = (key: TextKey, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [key]: { ...prev[key], [lang]: value },
    }))
  }

  /* ---------- counters ---------- */
  const handleCounterValue = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      counters: prev.counters.map((c, i) => (i === index ? { ...c, value } : c)),
    }))
  }

  const handleCounterLabel = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      counters: prev.counters.map((c, i) => (i === index ? { ...c, label: { ...c.label, [lang]: value } } : c)),
    }))
  }

  const addCounter = () => {
    setFormData((prev) => (prev.counters.length >= MAX_COUNTERS ? prev : { ...prev, counters: [...prev.counters, emptyCounter()] }))
  }

  const removeCounter = (index: number) => {
    setFormData((prev) => ({ ...prev, counters: prev.counters.filter((_, i) => i !== index) }))
  }

  /* ---------- files ---------- */
  const handleFile = (field: 'bgVideo' | 'bannerVideo') => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.files?.[0] || null }))
  }

  const handleStatusToggle = () => {
    setFormData((prev) => ({
      ...prev,
      status: prev.status === 'active' ? 'inactive' : 'active',
    }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setShowErrors(true)

    // Validate text fields in both languages; jump to the first tab that is incomplete.
    for (const { code, name } of LANGS) {
      for (const { key, label, min } of TEXT_FIELDS) {
        if (formData[key][code].trim().length < min) {
          setLang(code)
          toast.error(`Please enter the ${name} ${label.toLowerCase()} (at least ${min} character${min > 1 ? 's' : ''})`)
          return
        }
      }
    }

    // Validate counters: any row that was started must be complete
    for (let i = 0; i < formData.counters.length; i++) {
      const c = formData.counters[i]
      if (!isCounterTouched(c)) continue

      if (c.value.trim() === '') {
        toast.error(`Counter ${i + 1}: please enter a value (e.g. 500+)`)
        return
      }

      for (const { code, name } of LANGS) {
        if (c.label[code].trim().length < MIN_LENGTH) {
          setLang(code)
          toast.error(`Counter ${i + 1}: please enter the ${name} label (at least ${MIN_LENGTH} characters)`)
          return
        }
      }
    }

    try {
      const payload = new FormData()

      // bracket keys -> backend receives { title: { en, ar } }
      TEXT_FIELDS.forEach(({ key }) => {
        payload.append(`${key}[en]`, formData[key].en.trim())
        payload.append(`${key}[ar]`, formData[key].ar.trim())
      })

      // counters: only filled rows, sent as JSON (backend parses it)
      const counters = formData.counters.filter(isCounterTouched).map((c) => ({
        value: c.value.trim(),
        label: { en: c.label.en.trim(), ar: c.label.ar.trim() },
      }))
      payload.append('counters', JSON.stringify(counters))

      payload.append('status', formData.status)
      if (formData.bgVideo) payload.append('bgVideo', formData.bgVideo)
      if (formData.bannerVideo) payload.append('bannerVideo', formData.bannerVideo)

      await createHomeBanner(payload).unwrap()

      toast.success('Home Banner created successfully')
      setOpen(false)
      resetForm()
      // no refetch needed: the mutation invalidates the list tag
    } catch (error: any) {
      console.error(error)
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const isAr = lang === 'ar'
  const langName = isAr ? 'Arabic' : 'English'

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={() => setOpen(true)}>
        <IconifyIcon icon="solar:add-circle-broken" />
        Add Home Banner
      </button>

      {/* OVERLAY */}
      {open && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1040,
          }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* DRAWER */}
      <div
        className="position-fixed top-0 end-0 bg-white h-100 shadow-lg"
        style={{
          width: '560px',
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}>
        {/* HEADER */}
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Add Home Banner</h5>

          <button
            type="button"
            className="btn btn-sm btn-danger rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32 }}
            onClick={() => setOpen(false)}
            aria-label="Close drawer">
            ✕
          </button>
        </div>

        {/* noValidate: our own validation switches to the tab that needs attention */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="p-3">
            {/* LANGUAGE TABS */}
            <ul className="nav nav-tabs mb-3" role="tablist">
              {LANGS.map(({ code, tab }) => {
                const flagged = showErrors && isTabIncomplete(code)

                return (
                  <li className="nav-item" key={code} role="presentation">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={lang === code}
                      className={`nav-link d-flex align-items-center gap-2 ${lang === code ? 'active' : ''}`}
                      onClick={() => setLang(code)}>
                      {tab}

                      {flagged && (
                        <span
                          className="rounded-circle bg-danger d-inline-block"
                          style={{ width: 8, height: 8 }}
                          title="Missing required fields"
                          aria-label="Missing required fields"
                        />
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>

            <Row>
              {/* TEXT FIELDS FOR THE OPEN LANGUAGE */}
              {TEXT_FIELDS.map(({ key, label, multiline, min, hint }) => {
                const value = formData[key][lang]
                const invalid = showErrors && value.trim().length < min

                const common = {
                  id: `addHomeBanner-${key}`,
                  className: `form-control ${invalid ? 'is-invalid' : ''}`,
                  value,
                  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => handleTextChange(key, e.target.value),
                  dir: isAr ? 'rtl' : 'ltr',
                  lang,
                  disabled: isLoading,
                }

                return (
                  <Col md={12} key={key}>
                    <div className="mb-3">
                      <label htmlFor={common.id} className="form-label">
                        {label} ({langName})*
                      </label>

                      {multiline ? <textarea rows={4} {...common} /> : <input type="text" {...common} />}

                      {hint && !invalid && <div className="form-text">{hint}</div>}
                      {invalid && (
                        <div className="invalid-feedback d-block">
                          Enter at least {min} character{min > 1 ? 's' : ''}.
                        </div>
                      )}
                    </div>
                  </Col>
                )
              })}

              {/* COUNTERS */}
              <Col md={12}>
                <hr />

                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label className="form-label fw-semibold mb-0">Counters ({langName})</label>

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                    onClick={addCounter}
                    disabled={isLoading || formData.counters.length >= MAX_COUNTERS}>
                    <IconifyIcon icon="solar:add-circle-broken" />
                    Add counter
                  </button>
                </div>

                <p className="text-muted small mb-3">
                  Optional, up to {MAX_COUNTERS}. The value (e.g. 500+) is shared by both languages. Empty rows are ignored.
                </p>

                {formData.counters.length === 0 && <p className="text-muted small">No counters added.</p>}

                {formData.counters.map((counter, index) => {
                  const touched = isCounterTouched(counter)
                  const valueInvalid = showErrors && touched && counter.value.trim() === ''
                  const labelInvalid = showErrors && touched && counter.label[lang].trim().length < MIN_LENGTH

                  return (
                    <Row key={index} className="g-2 align-items-start mb-2">
                      <Col xs={4}>
                        <input
                          type="text"
                          className={`form-control ${valueInvalid ? 'is-invalid' : ''}`}
                          placeholder="500+"
                          aria-label={`Counter ${index + 1} value`}
                          value={counter.value}
                          onChange={(e) => handleCounterValue(index, e.target.value)}
                          disabled={isLoading}
                        />
                      </Col>

                      <Col xs={7}>
                        <input
                          type="text"
                          className={`form-control ${labelInvalid ? 'is-invalid' : ''}`}
                          placeholder={isAr ? 'التسمية' : 'Software Developed'}
                          aria-label={`Counter ${index + 1} label (${langName})`}
                          value={counter.label[lang]}
                          onChange={(e) => handleCounterLabel(index, e.target.value)}
                          dir={isAr ? 'rtl' : 'ltr'}
                          lang={lang}
                          disabled={isLoading}
                        />
                      </Col>

                      <Col xs={1} className="d-flex justify-content-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-light text-danger px-2"
                          onClick={() => removeCounter(index)}
                          disabled={isLoading}
                          aria-label={`Remove counter ${index + 1}`}>
                          <IconifyIcon icon="solar:trash-bin-trash-broken" />
                        </button>
                      </Col>
                    </Row>
                  )
                })}
              </Col>

              {/* SHARED FIELDS */}
              <Col md={12}>
                <hr />

                <p className="text-muted small mb-3">Media files and status are shared by both languages.</p>

                <div className="mb-3">
                  <label className="form-label" htmlFor="addHomeBannerBg">
                    Background Image / Video (optional)
                  </label>

                  <input
                    id="addHomeBannerBg"
                    ref={bgInputRef}
                    type="file"
                    accept="image/*,video/*"
                    className="form-control"
                    onChange={handleFile('bgVideo')}
                    disabled={isLoading}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="addHomeBannerMedia">
                    Banner Image / Video, right side (optional)
                  </label>

                  <input
                    id="addHomeBannerMedia"
                    ref={bannerInputRef}
                    type="file"
                    accept="image/*,video/*"
                    className="form-control"
                    onChange={handleFile('bannerVideo')}
                    disabled={isLoading}
                  />
                </div>
              </Col>

              {/* Status */}
              <Col md={12}>
                <div className="mb-3">
                  <label className="form-label d-block fw-semibold" htmlFor="addHomeBannerStatus">
                    Banner Status
                  </label>

                  <div className="d-flex align-items-center gap-3">
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="addHomeBannerStatus"
                        checked={formData.status === 'active'}
                        onChange={handleStatusToggle}
                        disabled={isLoading}
                        style={{ width: 46, height: 24, cursor: 'pointer' }}
                      />
                    </div>

                    <span className={`badge ${formData.status === 'active' ? 'bg-success' : 'bg-danger'}`}>
                      {formData.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </Col>
            </Row>
          </div>

          {/* FOOTER */}
          <div className="p-3 border-top d-flex gap-2">
            <button type="button" className="btn btn-light w-100" onClick={() => setOpen(false)} disabled={isLoading}>
              Cancel
            </button>

            <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2" disabled={isLoading}>
              <IconifyIcon icon="solar:diskette-broken" />
              {isLoading ? 'Adding...' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default AddHomeDrawer
