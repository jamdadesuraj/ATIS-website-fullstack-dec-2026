'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import {
  useAddPortfolioItemMutation,
  useCreatePortfolioMutation,
  useDeletePortfolioItemMutation,
  useDeletePortfolioMutation,
  useGetPortfolioQuery,
  useUpdatePortfolioItemMutation,
  useUpdatePortfolioMutation,
} from '@/store/portfolioApi'
import type { ILocalizedText, IPortfolioItem, PortfolioStatus } from '@/store/portfolioApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'title' | 'highlightText' | 'subTitle'

type FieldConfig = { name: TextKey; label: string; area?: boolean; min: number }

type FormState = Record<TextKey, ILocalizedText>

// one project card form
type ItemForm = { category: ILocalizedText; projectName: ILocalizedText; status: PortfolioStatus }

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const MIN_LENGTH = 2

const FIELDS: FieldConfig[] = [
  { name: 'title', label: 'Title', min: 2 },
  { name: 'highlightText', label: 'Highlight Text (coloured word)', min: 1 },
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

const emptyItem = (): ItemForm => ({ category: emptyText(), projectName: emptyText(), status: 'active' })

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
          <img src={preview} alt={label} style={{ width: '100%', height: 160, objectFit: 'contain' }} />
        </div>
      )}
    </div>
  )
}

// ============================================
// PAGE
// ============================================

const Portfolio = () => {
  const { data: list, isLoading } = useGetPortfolioQuery()
  const [createPortfolio, { isLoading: creating }] = useCreatePortfolioMutation()
  const [updatePortfolio, { isLoading: updating }] = useUpdatePortfolioMutation()
  const [deletePortfolio, { isLoading: deletingSection }] = useDeletePortfolioMutation()
  const [addPortfolioItem, { isLoading: adding }] = useAddPortfolioItemMutation()
  const [updatePortfolioItem, { isLoading: savingItem }] = useUpdatePortfolioItemMutation()
  const [deletePortfolioItem] = useDeletePortfolioItemMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)

  // project card form (add / edit)
  const [editing, setEditing] = useState<IPortfolioItem | null>(null)
  const [project, setProject] = useState<ItemForm>(emptyItem)
  const [imgFile, setImgFile] = useState<File | null>(null)
  const [itemFormKey, setItemFormKey] = useState(0) // remounts the image input after each save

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
        await updatePortfolio({ id: item._id, data }).unwrap()
        toast.success('Portfolio updated successfully')
      } else {
        await createPortfolio(data).unwrap()
        toast.success('Portfolio created successfully')
      }

      setSubmitted(false)
      // list refetches automatically (tags) and the effect above re-syncs the form
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteSection = async () => {
    if (!item || !(await confirmDelete('The whole Portfolio section and all its project images will be deleted permanently.'))) return
    try {
      await deletePortfolio(item._id).unwrap()
      setForm(emptyForm())
      resetItemForm()
      toast.success('Portfolio deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ============================================
  // PROJECT CARD HANDLERS
  // ============================================

  const resetItemForm = () => {
    setEditing(null)
    setProject(emptyItem())
    setImgFile(null)
    setItemFormKey((k) => k + 1)
  }

  const startEdit = (p: IPortfolioItem) => {
    setEditing(p)
    setProject({ category: toText(p.category), projectName: toText(p.projectName), status: p.status ?? 'active' })
    setImgFile(null)
    setItemFormKey((k) => k + 1)
  }

  const setProjectText = (field: 'category' | 'projectName', lang: Lang, value: string) =>
    setProject((prev) => ({ ...prev, [field]: { ...prev[field], [lang]: value } }))

  const handleSaveItem = async () => {
    if (!item) return

    const bad = (['category', 'projectName'] as const).some((f) => LANGS.some(({ lang }) => project[f][lang].trim().length < MIN_LENGTH))
    if (bad) {
      toast.error(`Category and project name are required in both languages (min ${MIN_LENGTH} characters)`)
      return
    }
    if (!editing && !imgFile) {
      toast.error('Please choose an image')
      return
    }

    try {
      const data = new FormData()
      data.append('category[en]', project.category.en.trim())
      data.append('category[ar]', project.category.ar.trim())
      data.append('projectName[en]', project.projectName.en.trim())
      data.append('projectName[ar]', project.projectName.ar.trim())
      data.append('status', project.status)
      if (imgFile) data.append('img', imgFile)

      if (editing) {
        await updatePortfolioItem({ id: item._id, itemId: editing._id, data }).unwrap()
        toast.success('Project updated successfully')
      } else {
        await addPortfolioItem({ id: item._id, data }).unwrap()
        toast.success('Project added successfully')
      }

      resetItemForm()
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleToggleStatus = async (p: IPortfolioItem) => {
    if (!item) return
    const data = new FormData()
    data.append('status', p.status === 'active' ? 'inactive' : 'active')
    try {
      await updatePortfolioItem({ id: item._id, itemId: p._id, data }).unwrap()
      toast.success('Status updated')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteItem = async (p: IPortfolioItem) => {
    if (!item || !(await confirmDelete('This project and its image will be deleted permanently.'))) return
    try {
      await deletePortfolioItem({ id: item._id, itemId: p._id }).unwrap()
      if (editing?._id === p._id) resetItemForm()
      toast.success('Project deleted successfully')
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
            <CardTitle as="h4">Portfolio</CardTitle>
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

      {/* ============ PROJECTS (after the section is created) ============ */}
      {item ? (
        <Card className="mt-3">
          <CardHeader>
            <CardTitle as="h4">Projects</CardTitle>
          </CardHeader>

          <CardBody>
            {/* ADD / EDIT FORM */}
            <div className="border rounded p-3 mb-4" key={itemFormKey}>
              <h5 className="mb-3">{editing ? 'Edit Project' : 'Add Project'}</h5>

              <ImageInput label="Project Image*" existingUrl={editing?.img} onFile={setImgFile} />

              <Row>
                {LANGS.map(({ lang, label }) => (
                  <Col md={6} key={lang}>
                    <div className="mb-3">
                      <label className="form-label">Project Name ({label})*</label>
                      <input
                        type="text"
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                        className="form-control"
                        placeholder={lang === 'en' ? 'e.g. Interior Design App' : ''}
                        value={project.projectName[lang]}
                        onChange={(e) => setProjectText('projectName', lang, e.target.value)}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Category ({label})*</label>
                      <input
                        type="text"
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                        className="form-control"
                        placeholder={lang === 'en' ? 'e.g. Mobile Apps' : ''}
                        value={project.category[lang]}
                        onChange={(e) => setProjectText('category', lang, e.target.value)}
                      />
                    </div>
                  </Col>
                ))}
              </Row>

              <div className="mb-3" style={{ maxWidth: 240 }}>
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={project.status}
                  onChange={(e) => setProject((prev) => ({ ...prev, status: e.target.value as PortfolioStatus }))}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="d-flex gap-2">
                <button type="button" className="btn btn-primary" onClick={handleSaveItem} disabled={adding || savingItem}>
                  {adding || savingItem ? 'Please wait...' : editing ? 'Update Project' : 'Add Project'}
                </button>
                {editing && (
                  <button type="button" className="btn btn-outline-secondary" onClick={resetItemForm}>
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {/* SAVED PROJECTS */}
            <h5 className="mb-3">Saved Projects</h5>
            {item.portfolioList?.length ? (
              <Row>
                {item.portfolioList.map((p, index) => (
                  <Col xl={3} lg={4} sm={6} key={p._id} className="mb-3">
                    <div className={`border rounded p-2 h-100 ${editing?._id === p._id ? 'border-primary' : ''}`}>
                      <div
                        className="bg-light rounded d-flex align-items-center justify-content-center mb-2 position-relative"
                        style={{ height: 160 }}>
                        <span className="position-absolute top-0 start-0 m-2 badge bg-dark">{String(index + 1).padStart(2, '0')}</span>
                        {p.img ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.img} alt={p.projectName?.en} style={{ maxWidth: '100%', maxHeight: 150, objectFit: 'contain' }} />
                        ) : (
                          <span className="text-muted small">No image</span>
                        )}
                      </div>

                      <div className="mb-2">
                        <div className="fw-semibold">{p.projectName?.en}</div>
                        <div className="text-muted small text-uppercase">{p.category?.en}</div>
                        <div className="text-muted small" dir="rtl">
                          {p.projectName?.ar} · {p.category?.ar}
                        </div>
                      </div>

                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className={`badge ${p.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>{p.status}</span>
                        <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleToggleStatus(p)}>
                          {p.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>

                      <div className="d-flex justify-content-between align-items-center">
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => startEdit(p)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => handleDeleteItem(p)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            ) : (
              <p className="text-muted">No projects added yet.</p>
            )}
          </CardBody>
        </Card>
      ) : (
        <p className="text-muted mt-3">Create the section first, then you can add projects.</p>
      )}
    </>
  )
}

export default Portfolio
