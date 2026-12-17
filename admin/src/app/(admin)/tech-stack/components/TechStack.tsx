'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import {
  useAddTechCategoryMutation,
  useCreateTechStackMutation,
  useDeleteTechCategoryMutation,
  useDeleteTechStackMutation,
  useGetTechStackQuery,
  useUpdateTechCategoryMutation,
  useUpdateTechStackMutation,
} from '@/store/techStackApi'
import type { ILocalizedText, ITechCat, TechStatus } from '@/store/techStackApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'title' | 'highlightText' | 'subTitle'

type FieldConfig = { name: TextKey; label: string; area?: boolean; min: number }

type FormState = Record<TextKey, ILocalizedText>

// one technology card form
type CardForm = { title: ILocalizedText; subTitle: ILocalizedText; status: TechStatus }

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const MIN_LENGTH = 2

const FIELDS: FieldConfig[] = [
  { name: 'title', label: 'Title', min: 2 },
  { name: 'highlightText', label: 'Highlight Text (coloured words)', min: 1 },
  { name: 'subTitle', label: 'Sub-Title', area: true, min: 2 },
]

// SweetAlert confirm shown before every delete
const confirmDelete = async (text: string) => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#6c757d',
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel',
  })
  return result.isConfirmed
}

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (t?: ILocalizedText): ILocalizedText => ({ en: t?.en ?? '', ar: t?.ar ?? '' })

const emptyForm = (): FormState => ({
  title: emptyText(),
  highlightText: emptyText(),
  subTitle: emptyText(),
})

const emptyCard = (): CardForm => ({ title: emptyText(), subTitle: emptyText(), status: 'active' })

const isLangIncomplete = (form: FormState, lang: Lang) => FIELDS.some((f) => form[f.name][lang].trim().length < f.min)

// ============================================
// IMAGE INPUT (preview of saved image or newly picked file)
// ============================================

const ImageInput = ({ label, existingUrl, onFile }: { label: string; existingUrl?: string; onFile: (file: File | null) => void }) => {
  const [preview, setPreview] = useState(existingUrl || '')

  useEffect(() => {
    return () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      e.target.value = ''
      return
    }

    onFile(file)
    setPreview(URL.createObjectURL(file))
  }

  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input type="file" accept="image/*" className="form-control" onChange={handleFile} />
      {preview && (
        <div className="border rounded p-2 bg-light mt-2" style={{ maxWidth: 240 }}>
          {/* plain <img>: works with blob: URLs and any Cloudinary domain */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt={label} style={{ width: '100%', height: 120, objectFit: 'contain' }} />
        </div>
      )}
    </div>
  )
}

// ============================================
// PAGE
// ============================================

const TechStack = () => {
  const { data: list, isLoading } = useGetTechStackQuery()
  const [createTechStack, { isLoading: creating }] = useCreateTechStackMutation()
  const [updateTechStack, { isLoading: updating }] = useUpdateTechStackMutation()
  const [deleteTechStack, { isLoading: deletingSection }] = useDeleteTechStackMutation()
  const [addTechCategory, { isLoading: adding }] = useAddTechCategoryMutation()
  const [updateTechCategory, { isLoading: savingCard }] = useUpdateTechCategoryMutation()
  const [deleteTechCategory] = useDeleteTechCategoryMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)

  // technology card form (add / edit)
  const [editing, setEditing] = useState<ITechCat | null>(null)
  const [card, setCard] = useState<CardForm>(emptyCard)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [cardFormKey, setCardFormKey] = useState(0) // remounts the image input after each save

  // ============================================
  // LOAD EXISTING DATA
  // ============================================

  useEffect(() => {
    if (!item) return

    setForm({
      title: toText(item.title),
      highlightText: toText(item.highlightText),
      subTitle: toText(item.subTitle),
    })
  }, [item])

  // ============================================
  // SECTION HANDLERS
  // ============================================

  const setText = (name: TextKey, lang: Lang, value: string) => {
    setForm((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)

    // manual validation (native `required` can't focus inputs inside a hidden tab)
    const badLang = LANGS.find(({ lang }) => isLangIncomplete(form, lang))
    if (badLang) {
      setActiveLang(badLang.lang)
      toast.error(`Please complete all required fields in the ${badLang.label} tab`)
      return
    }

    try {
      const data = new FormData()
      FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, form[name].en.trim())
        data.append(`${name}[ar]`, form[name].ar.trim())
      })

      if (item) {
        await updateTechStack({ id: item._id, data }).unwrap()
        toast.success('Tech Stack updated successfully')
      } else {
        await createTechStack(data).unwrap()
        toast.success('Tech Stack created successfully')
      }

      setSubmitted(false)
      // list refetches automatically (tags) and the effect above re-syncs the form
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteSection = async () => {
    if (!item || !(await confirmDelete('The whole Tech Stack section and all its logos will be deleted permanently.'))) return
    try {
      await deleteTechStack(item._id).unwrap()
      setForm(emptyForm())
      resetCardForm()
      toast.success('Tech Stack deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ============================================
  // TECHNOLOGY CARD HANDLERS
  // ============================================

  const resetCardForm = () => {
    setEditing(null)
    setCard(emptyCard())
    setLogoFile(null)
    setCardFormKey((k) => k + 1)
  }

  const startEdit = (c: ITechCat) => {
    setEditing(c)
    setCard({ title: toText(c.title), subTitle: toText(c.subTitle), status: c.status ?? 'active' })
    setLogoFile(null)
    setCardFormKey((k) => k + 1)
  }

  const setCardText = (field: 'title' | 'subTitle', lang: Lang, value: string) =>
    setCard((prev) => ({ ...prev, [field]: { ...prev[field], [lang]: value } }))

  const handleSaveCard = async () => {
    if (!item) return

    const bad = (['title', 'subTitle'] as const).some((f) => LANGS.some(({ lang }) => card[f][lang].trim().length < MIN_LENGTH))
    if (bad) {
      toast.error(`Name and category label are required in both languages (min ${MIN_LENGTH} characters)`)
      return
    }
    if (!editing && !logoFile) {
      toast.error('Please choose a logo')
      return
    }

    try {
      const data = new FormData()
      data.append('title[en]', card.title.en.trim())
      data.append('title[ar]', card.title.ar.trim())
      data.append('subTitle[en]', card.subTitle.en.trim())
      data.append('subTitle[ar]', card.subTitle.ar.trim())
      data.append('status', card.status)
      if (logoFile) data.append('logo', logoFile)

      if (editing) {
        await updateTechCategory({ id: item._id, categoryId: editing._id, data }).unwrap()
        toast.success('Technology updated successfully')
      } else {
        await addTechCategory({ id: item._id, data }).unwrap()
        toast.success('Technology added successfully')
      }

      resetCardForm()
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleToggleStatus = async (c: ITechCat) => {
    if (!item) return
    const data = new FormData()
    data.append('status', c.status === 'active' ? 'inactive' : 'active')
    try {
      await updateTechCategory({ id: item._id, categoryId: c._id, data }).unwrap()
      toast.success('Status updated')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteCard = async (c: ITechCat) => {
    if (!item || !(await confirmDelete('This technology and its logo will be deleted permanently.'))) return
    try {
      await deleteTechCategory({ id: item._id, categoryId: c._id }).unwrap()
      if (editing?._id === c._id) resetCardForm()
      toast.success('Technology deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ============================================
  // RENDER
  // ============================================

  if (isLoading) return <div>Loading...</div>

  const busy = creating || updating

  const renderField = ({ name, label, area }: FieldConfig, lang: Lang, langLabel: string) => {
    const common = {
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      className: 'form-control',
      value: form[name][lang],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setText(name, lang, e.target.value),
    }

    return (
      <Col md={area ? 12 : 6} key={name}>
        <div className="mb-3">
          <label className="form-label">
            {label} ({langLabel})*
          </label>
          {area ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
        </div>
      </Col>
    )
  }

  return (
    <>
      {/* ============ SECTION TEXT ============ */}
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader className="d-flex justify-content-between align-items-center">
            <CardTitle as="h4">Tech Stack</CardTitle>
            {item && (
              <button type="button" className="btn btn-sm btn-soft-danger" onClick={handleDeleteSection} disabled={deletingSection}>
                {deletingSection ? 'Deleting...' : 'Delete section'}
              </button>
            )}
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

              <Tab.Content>
                {LANGS.map(({ lang, label }) => (
                  <Tab.Pane eventKey={lang} key={lang}>
                    <Row>{FIELDS.map((f) => renderField(f, lang, label))}</Row>
                  </Tab.Pane>
                ))}
              </Tab.Content>
            </Tab.Container>

            <button type="submit" className="btn btn-primary w-100 mt-2" disabled={busy}>
              {busy ? 'Please wait...' : item?._id ? 'Update' : 'Create'}
            </button>
          </CardBody>
        </Card>
      </form>

      {/* ============ TECHNOLOGIES (after the section is created) ============ */}
      {item ? (
        <Card className="mt-3">
          <CardHeader>
            <CardTitle as="h4">Technologies</CardTitle>
          </CardHeader>

          <CardBody>
            {/* ADD / EDIT FORM */}
            <div className="border rounded p-3 mb-4" key={cardFormKey}>
              <h5 className="mb-3">{editing ? 'Edit Technology' : 'Add Technology'}</h5>

              <ImageInput label="Logo*" existingUrl={editing?.logo} onFile={setLogoFile} />

              <Row>
                {LANGS.map(({ lang, label }) => (
                  <Col md={6} key={lang}>
                    <div className="mb-3">
                      <label className="form-label">Name ({label})*</label>
                      <input
                        type="text"
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                        className="form-control"
                        placeholder={lang === 'en' ? 'e.g. Bootstrap' : ''}
                        value={card.title[lang]}
                        onChange={(e) => setCardText('title', lang, e.target.value)}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Category Label ({label})*</label>
                      <input
                        type="text"
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                        className="form-control"
                        placeholder={lang === 'en' ? 'e.g. Frontend' : ''}
                        value={card.subTitle[lang]}
                        onChange={(e) => setCardText('subTitle', lang, e.target.value)}
                      />
                    </div>
                  </Col>
                ))}
              </Row>

              <div className="mb-3" style={{ maxWidth: 240 }}>
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={card.status}
                  onChange={(e) => setCard((prev) => ({ ...prev, status: e.target.value as TechStatus }))}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="d-flex gap-2">
                <button type="button" className="btn btn-primary" onClick={handleSaveCard} disabled={adding || savingCard}>
                  {adding || savingCard ? 'Please wait...' : editing ? 'Update Technology' : 'Add Technology'}
                </button>
                {editing && (
                  <button type="button" className="btn btn-outline-secondary" onClick={resetCardForm}>
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {/* SAVED CARDS */}
            <h5 className="mb-3">Saved Technologies</h5>
            {item.category?.length ? (
              <Row>
                {item.category.map((c) => (
                  <Col xl={3} lg={4} sm={6} key={c._id} className="mb-3">
                    <div className={`border rounded p-2 h-100 ${editing?._id === c._id ? 'border-primary' : ''}`}>
                      <div className="bg-light rounded d-flex align-items-center justify-content-center mb-2" style={{ height: 100 }}>
                        {c.logo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={c.logo} alt={c.title?.en} style={{ maxWidth: '100%', maxHeight: 80, objectFit: 'contain' }} />
                        ) : (
                          <span className="text-muted small">No logo</span>
                        )}
                      </div>

                      <div className="mb-2">
                        <div className="fw-semibold">{c.title?.en}</div>
                        <div className="text-muted small text-uppercase">{c.subTitle?.en}</div>
                        <div className="text-muted small" dir="rtl">
                          {c.title?.ar} · {c.subTitle?.ar}
                        </div>
                      </div>

                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className={`badge ${c.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>{c.status}</span>
                        <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleToggleStatus(c)}>
                          {c.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>

                      <div className="d-flex justify-content-between align-items-center">
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => startEdit(c)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => handleDeleteCard(c)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            ) : (
              <p className="text-muted">No technologies added yet.</p>
            )}
          </CardBody>
        </Card>
      ) : (
        <p className="text-muted mt-3">Create the section first, then you can add technologies.</p>
      )}
    </>
  )
}

export default TechStack
