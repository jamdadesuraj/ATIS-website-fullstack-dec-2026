'use client'

import React, { useEffect, useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import { Col, Row } from 'react-bootstrap'
import { IAITrasformations, useUpdateTrasformationMutation } from '@/store/aiTrasformationApi' // CHANGED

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
  img: File | null // newly picked image (replaces the saved one)
  currentUrl?: string // already saved image, kept unless replaced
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

// A row counts only if the admin typed / picked anything in it (or it already has an image)
const isIncludeTouched = (i: IncludeItem) => i.label.en.trim() !== '' || i.label.ar.trim() !== ''
const isStrategyTouched = (s: StrategyItem) => s.name.en.trim() !== '' || s.name.ar.trim() !== '' || s.img !== null || !!s.currentUrl

const buildFormState = (item: IAITrasformations): FormState => ({
  // CHANGED
  title: { en: item.title?.en || '', ar: item.title?.ar || '' },
  subTitle: { en: item.subTitle?.en || '', ar: item.subTitle?.ar || '' },
  name: { en: item.name?.en || '', ar: item.name?.ar || '' },
  desc: { en: item.desc?.en || '', ar: item.desc?.ar || '' },
  img: null,
  includes:
    item.includes && item.includes.length > 0
      ? item.includes.map((inc) => ({ label: { en: inc.label?.en || '', ar: inc.label?.ar || '' } }))
      : [emptyInclude()],
  strategyTitle: { en: item.strategyTitle?.en || '', ar: item.strategyTitle?.ar || '' },
  highlightText: { en: item.highlightText?.en || '', ar: item.highlightText?.ar || '' },
  strategySubTitle: { en: item.strategySubTitle?.en || '', ar: item.strategySubTitle?.ar || '' },
  strategies:
    item.strategies && item.strategies.length > 0
      ? item.strategies.map((s) => ({
          name: { en: s.name?.en || '', ar: s.name?.ar || '' },
          img: null,
          currentUrl: s.img,
        }))
      : Array.from({ length: 4 }, emptyStrategy),
  status: item.status || 'active',
})

/* ------------------------------------------------------------------ */
/* Image picker with preview of the saved or the newly picked image    */
/* ------------------------------------------------------------------ */

type ImagePickerProps = {
  id: string
  currentUrl?: string
  file: File | null
  onChange: (file: File | null) => void
  disabled: boolean
  size: 'sm' | 'lg'
  label?: string
  helper?: string
}

const ImagePicker = ({ id, currentUrl, file, onChange, disabled, size, label, helper }: ImagePickerProps) => {
  const [blobUrl, setBlobUrl] = useState('')

  // Create / clean up the local preview URL for a newly selected file
  useEffect(() => {
    if (!file) {
      setBlobUrl('')
      return
    }

    const url = URL.createObjectURL(file)
    setBlobUrl(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  const preview = file ? blobUrl : currentUrl || ''

  const handle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] || null

    if (picked && !picked.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      e.target.value = ''
      return
    }

    onChange(picked)
  }

  if (size === 'sm') {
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

  return (
    <>
      {preview && (
        <div className="mb-3">
          <label className="form-label">
            {label} - {file ? 'New Preview' : 'Current Preview'}
          </label>

          <div
            className="border rounded p-2 bg-light d-flex align-items-center justify-content-center overflow-hidden"
            style={{ width: '100%', minHeight: 200 }}>
            {/* plain <img>: works with blob: URLs and any Cloudinary domain */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt={`${label} preview`} style={{ width: '100%', height: 220, objectFit: 'contain', borderRadius: 8 }} />
          </div>
        </div>
      )}

      <div className="mb-3">
        <label className="form-label" htmlFor={id}>
          {label} (optional)
        </label>

        <input id={id} type="file" accept="image/*" className="form-control" onChange={handle} disabled={disabled} />

        {helper && <small className="text-muted">{helper}</small>}
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Drawer                                                              */
/* ------------------------------------------------------------------ */

const EditAITrasformation = ({ item }: { item: IAITrasformations }) => {
  // CHANGED
  const [open, setOpen] = useState(false)

  const [updateAITrasformation, { isLoading }] = useUpdateTrasformationMutation() // CHANGED

  const [formData, setFormData] = useState<FormState>(() => buildFormState(item))

  // Changing this remounts the file inputs, which clears them on every open
  const [fileKey, setFileKey] = useState(0)

  // Active language tab, and whether to flag incomplete tabs (after a submit attempt)
  const [lang, setLang] = useState<Lang>('en')
  const [showErrors, setShowErrors] = useState(false)

  // ============================================
  // LOAD EXISTING DATA (from the list row, no extra request)
  // ============================================

  const resetFromItem = () => {
    setFormData(buildFormState(item))
    setLang('en')
    setShowErrors(false)
    setFileKey((k) => k + 1)
  }

  // Always start from the latest saved values when the drawer opens
  // (also discards anything typed before a cancelled edit)
  const openDrawer = () => {
    resetFromItem()
    setOpen(true)
  }

  // ============================================
  // INPUT CHANGE
  // ============================================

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

  const handleStatusToggle = () => {
    setFormData((prev) => ({
      ...prev,
      status: prev.status === 'active' ? 'inactive' : 'active',
    }))
  }

  // ============================================
  // INCLUDES
  // ============================================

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

  // ============================================
  // STRATEGY CARDS
  // ============================================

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

  // ============================================
  // SUBMIT
  // ============================================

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
      const data = new FormData()

      // bracket keys -> backend receives { title: { en, ar } }
      ALL_TEXT_FIELDS.forEach(({ key }) => {
        data.append(`${key}[en]`, formData[key].en.trim())
        data.append(`${key}[ar]`, formData[key].ar.trim())
      })

      // includes: the full list replaces the saved one (empty rows are dropped)
      const includes = formData.includes.filter(isIncludeTouched).map((inc) => ({
        label: { en: inc.label.en.trim(), ar: inc.label.ar.trim() },
      }))
      data.append('includes', JSON.stringify(includes))

      // strategy cards: the full list replaces the saved one.
      //  - "img" = the saved URL, so the old image is kept
      //  - a new file for card N goes in "strategyImgN" and wins over the saved URL
      //  - N is the position AFTER empty cards were removed
      const strategies = formData.strategies.filter(isStrategyTouched)
      data.append(
        'strategies',
        JSON.stringify(
          strategies.map((s) => ({
            name: { en: s.name.en.trim(), ar: s.name.ar.trim() },
            ...(s.currentUrl && { img: s.currentUrl }),
          })),
        ),
      )
      strategies.forEach((s, i) => {
        if (s.img) data.append(`strategyImg${i}`, s.img)
      })

      // banner image is only sent when replaced; otherwise the old one is kept
      if (formData.img) data.append('img', formData.img)

      data.append('status', formData.status)

      await updateAITrasformation({ trasformationId: item._id, data }).unwrap() // CHANGED

      toast.success('AI Trasformation updated successfully')
      setOpen(false)
      // list refetches automatically (tags); drawer re-syncs on next open
    } catch (error: any) {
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
      id: `editAITrasformation-${key}-${item._id}`,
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
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit AI Trasformation">
        <IconifyIcon icon="solar:pen-2-broken" />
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
          <h5 className="mb-0 fw-bold">Edit AI Trasformation</h5>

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

                <p className="text-muted small mb-3">
                  Optional, up to {MAX_INCLUDES} items. Empty rows are ignored, and saving replaces the old list.
                </p>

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
                <div className="mt-3">
                  <ImagePicker
                    key={`img-${fileKey}`}
                    id={`editAITrasformationImg-${item._id}`}
                    size="lg"
                    label="Big Banner Image"
                    helper="Select an image to replace the current one."
                    currentUrl={item.img}
                    file={formData.img}
                    onChange={(file) => setFormData((prev) => ({ ...prev, img: file }))}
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
                  Optional, up to {MAX_STRATEGIES}. The card number (01, 02, ...) follows the order here. The image is shared by both languages; pick
                  a file only to replace the current one. Saving replaces the old cards.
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

                      {/* key includes the saved URL so the preview stays right when cards are removed */}
                      <ImagePicker
                        key={`strategy-${fileKey}-${index}-${s.currentUrl ?? 'new'}`}
                        id={`editAITrasformationStrategyImg-${item._id}-${index}`}
                        size="sm"
                        currentUrl={s.currentUrl}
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
                  <label className="form-label d-block fw-semibold" htmlFor={`editAITrasformationStatus-${item._id}`}>
                    Status
                  </label>

                  <div className="d-flex align-items-center gap-3">
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id={`editAITrasformationStatus-${item._id}`}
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
              {isLoading ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default EditAITrasformation
