'use client'

import React, { useEffect, useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import { Col, Row } from 'react-bootstrap'
import { useCreateTrasformationMutation } from '@/store/aiTrasformationApi' // CHANGED

type Lang = 'en' | 'ar'

type LocalizedText = {
  en: string
  ar: string
}

type TextKey = 'title' | 'subTitle' | 'name' | 'desc' | 'strategyTitle' | 'highlightText' | 'strategySubTitle'

// One line of "What's Included"
type IncludeItem = {
  label: LocalizedText
}

// One strategy card (Discover / Plan / Build / Launch & Grow)
type StrategyItem = {
  name: LocalizedText
  img: File | null // shared by both languages
}

type FormState = {
  title: LocalizedText
  subTitle: LocalizedText
  name: LocalizedText
  desc: LocalizedText
  img: File | null
  includes: IncludeItem[]
  strategyTitle: LocalizedText
  highlightText: LocalizedText
  strategySubTitle: LocalizedText
  strategies: StrategyItem[]
  status: 'active' | 'inactive'
}

type TextField = { key: TextKey; label: string; multiline: boolean; min: number; hint?: string }

const MIN_LENGTH = 2
const MAX_INCLUDES = 20
const MAX_STRATEGIES = 8

const LANGS: { code: Lang; tab: string; name: string }[] = [
  { code: 'en', tab: 'English', name: 'English' },
  { code: 'ar', tab: 'العربية', name: 'Arabic' },
]

// Section 1: "Unlock The Power Of AI With The Right Strategy" + Overview
const SECTION1_FIELDS: TextField[] = [
  { key: 'title', label: 'Title', multiline: false, min: MIN_LENGTH, hint: 'e.g. Unlock The Power Of AI With The Right Strategy' },
  { key: 'subTitle', label: 'Sub-Title', multiline: false, min: MIN_LENGTH, hint: 'Small line under the title' },
  { key: 'name', label: 'Overview Heading', multiline: false, min: MIN_LENGTH, hint: 'e.g. Overview' },
  { key: 'desc', label: 'Overview Description', multiline: true, min: MIN_LENGTH, hint: 'Leave a blank line between paragraphs' },
]

// Section 2: "Our AI Strategy Services"
const SECTION2_FIELDS: TextField[] = [
  { key: 'strategyTitle', label: 'Strategy Title', multiline: false, min: MIN_LENGTH, hint: 'e.g. Our AI Strategy' },
  { key: 'highlightText', label: 'Highlight Text', multiline: false, min: 1, hint: 'Coloured word after the title, e.g. Services' },
  { key: 'strategySubTitle', label: 'Strategy Sub-Title', multiline: false, min: MIN_LENGTH, hint: 'e.g. A simple, proven approach...' },
]

const ALL_TEXT_FIELDS = [...SECTION1_FIELDS, ...SECTION2_FIELDS]

const emptyText = (): LocalizedText => ({ en: '', ar: '' })
const emptyInclude = (): IncludeItem => ({ label: emptyText() })
const emptyStrategy = (): StrategyItem => ({ name: emptyText(), img: null })

const getInitialState = (): FormState => ({
  title: emptyText(),
  subTitle: emptyText(),
  name: emptyText(),
  desc: emptyText(),
  img: null,
  includes: [emptyInclude()],
  strategyTitle: emptyText(),
  highlightText: emptyText(),
  strategySubTitle: emptyText(),
  strategies: Array.from({ length: 4 }, emptyStrategy),
  status: 'active',
})

// A row counts only if the admin typed / picked anything in it
const isIncludeTouched = (i: IncludeItem) => i.label.en.trim() !== '' || i.label.ar.trim() !== ''
const isStrategyTouched = (s: StrategyItem) => s.name.en.trim() !== '' || s.name.ar.trim() !== '' || s.img !== null

/* ------------------------------------------------------------------ */
/* Small image picker with preview (used by every strategy card)       */
/* ------------------------------------------------------------------ */

const ImagePicker = ({
  id,
  file,
  onChange,
  disabled,
}: {
  id: string
  file: File | null
  onChange: (file: File | null) => void
  disabled: boolean
}) => {
  const [preview, setPreview] = useState('')

  useEffect(() => {
    if (!file) {
      setPreview('')
      return
    }

    const url = URL.createObjectURL(file)
    setPreview(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  const handle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] || null

    if (picked && !picked.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      e.target.value = ''
      return
    }

    onChange(picked)
  }

  return (
    <div className="d-flex align-items-center gap-2">
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Preview" width={44} height={44} className="rounded border flex-shrink-0" style={{ objectFit: 'cover' }} />
      )}

      <input id={id} type="file" accept="image/*" className="form-control form-control-sm" onChange={handle} disabled={disabled} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Drawer                                                              */
/* ------------------------------------------------------------------ */

const AddAITrasformation = () => {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState<FormState>(getInitialState)

  // Changing this remounts the file inputs, which clears them on reset
  const [fileKey, setFileKey] = useState(0)

  // Active language tab, and whether to flag incomplete tabs (after a submit attempt)
  const [lang, setLang] = useState<Lang>('en')
  const [showErrors, setShowErrors] = useState(false)

  const [createAITrasformation, { isLoading }] = useCreateTrasformationMutation() // CHANGED

  const resetForm = () => {
    setFormData(getInitialState())
    setLang('en')
    setShowErrors(false)
    setFileKey((k) => k + 1)
  }

  // Is anything required missing in this language tab?
  const isTabIncomplete = (code: Lang) =>
    ALL_TEXT_FIELDS.some(({ key, min }) => formData[key][code].trim().length < min) ||
    formData.includes.some((i) => isIncludeTouched(i) && i.label[code].trim().length < MIN_LENGTH) ||
    formData.strategies.some((s) => isStrategyTouched(s) && s.name[code].trim().length < MIN_LENGTH)

  const handleTextChange = (key: TextKey, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [key]: { ...prev[key], [lang]: value },
    }))
  }

  /* ---------- includes ---------- */
  const handleIncludeLabel = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      includes: prev.includes.map((inc, i) => (i === index ? { label: { ...inc.label, [lang]: value } } : inc)),
    }))
  }

  const addInclude = () => {
    setFormData((prev) => (prev.includes.length >= MAX_INCLUDES ? prev : { ...prev, includes: [...prev.includes, emptyInclude()] }))
  }

  const removeInclude = (index: number) => {
    setFormData((prev) => ({ ...prev, includes: prev.includes.filter((_, i) => i !== index) }))
  }

  /* ---------- strategy cards ---------- */
  const handleStrategyName = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      strategies: prev.strategies.map((s, i) => (i === index ? { ...s, name: { ...s.name, [lang]: value } } : s)),
    }))
  }

  const handleStrategyImg = (index: number, file: File | null) => {
    setFormData((prev) => ({
      ...prev,
      strategies: prev.strategies.map((s, i) => (i === index ? { ...s, img: file } : s)),
    }))
  }

  const addStrategy = () => {
    setFormData((prev) => (prev.strategies.length >= MAX_STRATEGIES ? prev : { ...prev, strategies: [...prev.strategies, emptyStrategy()] }))
  }

  const removeStrategy = (index: number) => {
    setFormData((prev) => ({ ...prev, strategies: prev.strategies.filter((_, i) => i !== index) }))
  }

  /* ---------- banner image ---------- */
  const handleBannerImg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null

    if (file && !file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      e.target.value = ''
      return
    }

    setFormData((prev) => ({ ...prev, img: file }))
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
      for (const { key, label, min } of ALL_TEXT_FIELDS) {
        if (formData[key][code].trim().length < min) {
          setLang(code)
          toast.error(`Please enter the ${name} ${label.toLowerCase()} (at least ${min} character${min > 1 ? 's' : ''})`)
          return
        }
      }
    }

    // Validate "What's Included": any row that was started must be complete
    for (let i = 0; i < formData.includes.length; i++) {
      const inc = formData.includes[i]
      if (!isIncludeTouched(inc)) continue

      for (const { code, name } of LANGS) {
        if (inc.label[code].trim().length < MIN_LENGTH) {
          setLang(code)
          toast.error(`Included item ${i + 1}: please enter the ${name} text (at least ${MIN_LENGTH} characters)`)
          return
        }
      }
    }

    // Validate strategy cards: any card that was started must be complete
    for (let i = 0; i < formData.strategies.length; i++) {
      const s = formData.strategies[i]
      if (!isStrategyTouched(s)) continue

      for (const { code, name } of LANGS) {
        if (s.name[code].trim().length < MIN_LENGTH) {
          setLang(code)
          toast.error(`Strategy card ${i + 1}: please enter the ${name} name (at least ${MIN_LENGTH} characters)`)
          return
        }
      }
    }

    try {
      const payload = new FormData()

      // bracket keys -> backend receives { title: { en, ar } }
      ALL_TEXT_FIELDS.forEach(({ key }) => {
        payload.append(`${key}[en]`, formData[key].en.trim())
        payload.append(`${key}[ar]`, formData[key].ar.trim())
      })

      // includes: only filled rows, sent as JSON (backend parses it)
      const includes = formData.includes.filter(isIncludeTouched).map((inc) => ({
        label: { en: inc.label.en.trim(), ar: inc.label.ar.trim() },
      }))
      payload.append('includes', JSON.stringify(includes))

      // strategy cards: only filled cards; the image of card N goes in "strategyImgN",
      // where N is the position AFTER empty cards were removed
      const strategies = formData.strategies.filter(isStrategyTouched)
      payload.append('strategies', JSON.stringify(strategies.map((s) => ({ name: { en: s.name.en.trim(), ar: s.name.ar.trim() } }))))
      strategies.forEach((s, i) => {
        if (s.img) payload.append(`strategyImg${i}`, s.img)
      })

      if (formData.img) payload.append('img', formData.img)
      payload.append('status', formData.status)

      await createAITrasformation(payload).unwrap()

      toast.success('AI Trasformation created successfully')
      setOpen(false)
      resetForm()
      // no refetch needed: the mutation invalidates the section tag
    } catch (error: any) {
      console.error(error)
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const isAr = lang === 'ar'
  const langName = isAr ? 'Arabic' : 'English'

  // One localized text input / textarea
  const renderTextField = ({ key, label, multiline, min, hint }: TextField) => {
    const value = formData[key][lang]
    const invalid = showErrors && value.trim().length < min

    const common = {
      id: `addAITrasformation-${key}`,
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

          {multiline ? <textarea rows={5} {...common} /> : <input type="text" {...common} />}

          {hint && !invalid && <div className="form-text">{hint}</div>}
          {invalid && (
            <div className="invalid-feedback d-block">
              Enter at least {min} character{min > 1 ? 's' : ''}.
            </div>
          )}
        </div>
      </Col>
    )
  }

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={() => setOpen(true)}>
        <IconifyIcon icon="solar:add-circle-broken" />
        Add AI Trasformation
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
          width: '580px',
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}>
        {/* HEADER */}
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Add AI Trasformation</h5>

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
              {/* ================= SECTION 1 ================= */}
              <Col md={12}>
                <h6 className="fw-bold text-primary mb-3">Section 1 - Overview</h6>
              </Col>

              {SECTION1_FIELDS.map(renderTextField)}

              {/* WHAT'S INCLUDED */}
              <Col md={12}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label className="form-label fw-semibold mb-0">What&apos;s Included ({langName})</label>

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                    onClick={addInclude}
                    disabled={isLoading || formData.includes.length >= MAX_INCLUDES}>
                    <IconifyIcon icon="solar:add-circle-broken" />
                    Add item
                  </button>
                </div>

                <p className="text-muted small mb-3">Optional, up to {MAX_INCLUDES} items. Empty rows are ignored.</p>

                {formData.includes.length === 0 && <p className="text-muted small">No items added.</p>}

                {formData.includes.map((inc, index) => {
                  const invalid = showErrors && isIncludeTouched(inc) && inc.label[lang].trim().length < MIN_LENGTH

                  return (
                    <Row key={index} className="g-2 align-items-start mb-2">
                      <Col xs={11}>
                        <input
                          type="text"
                          className={`form-control ${invalid ? 'is-invalid' : ''}`}
                          placeholder={isAr ? 'العنصر' : 'e.g. Security patches and updates'}
                          aria-label={`Included item ${index + 1} (${langName})`}
                          value={inc.label[lang]}
                          onChange={(e) => handleIncludeLabel(index, e.target.value)}
                          dir={isAr ? 'rtl' : 'ltr'}
                          lang={lang}
                          disabled={isLoading}
                        />
                      </Col>

                      <Col xs={1} className="d-flex justify-content-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-light text-danger px-2"
                          onClick={() => removeInclude(index)}
                          disabled={isLoading}
                          aria-label={`Remove included item ${index + 1}`}>
                          <IconifyIcon icon="solar:trash-bin-trash-broken" />
                        </button>
                      </Col>
                    </Row>
                  )
                })}
              </Col>

              {/* BANNER IMAGE */}
              <Col md={12}>
                <div className="mb-3 mt-3">
                  <label className="form-label" htmlFor="addAITrasformationImg">
                    Big Banner Image (optional)
                  </label>

                  <input
                    key={`img-${fileKey}`}
                    id="addAITrasformationImg"
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={handleBannerImg}
                    disabled={isLoading}
                  />
                </div>
              </Col>

              {/* ================= SECTION 2 ================= */}
              <Col md={12}>
                <hr />
                <h6 className="fw-bold text-primary mb-3">Section 2 - AI Strategy Services</h6>
              </Col>

              {SECTION2_FIELDS.map(renderTextField)}

              {/* STRATEGY CARDS */}
              <Col md={12}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label className="form-label fw-semibold mb-0">Strategy Cards ({langName})</label>

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                    onClick={addStrategy}
                    disabled={isLoading || formData.strategies.length >= MAX_STRATEGIES}>
                    <IconifyIcon icon="solar:add-circle-broken" />
                    Add card
                  </button>
                </div>

                <p className="text-muted small mb-3">
                  Optional, up to {MAX_STRATEGIES}. The card number (01, 02, ...) follows the order here. The image is shared by both languages. Empty
                  cards are ignored.
                </p>

                {formData.strategies.length === 0 && <p className="text-muted small">No cards added.</p>}

                {formData.strategies.map((s, index) => {
                  const invalid = showErrors && isStrategyTouched(s) && s.name[lang].trim().length < MIN_LENGTH

                  return (
                    <div key={index} className="border rounded p-2 mb-2 bg-light-subtle">
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <span className="badge bg-dark rounded-pill">{String(index + 1).padStart(2, '0')}</span>

                        <input
                          type="text"
                          className={`form-control form-control-sm ${invalid ? 'is-invalid' : ''}`}
                          placeholder={isAr ? 'الاسم' : 'e.g. Discover'}
                          aria-label={`Strategy card ${index + 1} name (${langName})`}
                          value={s.name[lang]}
                          onChange={(e) => handleStrategyName(index, e.target.value)}
                          dir={isAr ? 'rtl' : 'ltr'}
                          lang={lang}
                          disabled={isLoading}
                        />

                        <button
                          type="button"
                          className="btn btn-sm btn-light text-danger px-2"
                          onClick={() => removeStrategy(index)}
                          disabled={isLoading}
                          aria-label={`Remove strategy card ${index + 1}`}>
                          <IconifyIcon icon="solar:trash-bin-trash-broken" />
                        </button>
                      </div>

                      <ImagePicker
                        key={`strategy-${fileKey}-${index}`}
                        id={`addAITrasformationStrategyImg-${index}`}
                        file={s.img}
                        onChange={(file) => handleStrategyImg(index, file)}
                        disabled={isLoading}
                      />
                    </div>
                  )
                })}
              </Col>

              {/* Status */}
              <Col md={12}>
                <hr />

                <div className="mb-3">
                  <label className="form-label d-block fw-semibold" htmlFor="addAITrasformationStatus">
                    Status
                  </label>

                  <div className="d-flex align-items-center gap-3">
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="addAITrasformationStatus"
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

export default AddAITrasformation
