'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import {
  useAddAiToolLogosMutation,
  useCreateAiToolsMutation,
  useDeleteAiToolMutation,
  useDeleteAiToolsMutation,
  useGetAiToolsQuery,
  useUpdateAiToolMutation,
  useUpdateAiToolsMutation,
} from '@/store/aiToolsApi'
import type { AiToolStatus, ILocalizedText } from '@/store/aiToolsApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'title' | 'highlightText' | 'subTitle'

type FieldConfig = { name: TextKey; label: string; area?: boolean; min: number }

type FormState = Record<TextKey, ILocalizedText>

type NewLogo = { id: string; file: File; preview: string; status: AiToolStatus }

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const FIELDS: FieldConfig[] = [
  { name: 'title', label: 'Title', min: 2 },
  { name: 'highlightText', label: 'Highlight Text (coloured words)', min: 1 },
  { name: 'subTitle', label: 'Sub-Title', area: true, min: 2 },
]

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (t?: ILocalizedText): ILocalizedText => ({ en: t?.en ?? '', ar: t?.ar ?? '' })

const emptyForm = (): FormState => ({
  title: emptyText(),
  highlightText: emptyText(),
  subTitle: emptyText(),
})

const isLangIncomplete = (form: FormState, lang: Lang) => FIELDS.some((f) => form[f.name][lang].trim().length < f.min)

// ============================================
// PAGE
// ============================================

const AITools = () => {
  const { data: list, isLoading } = useGetAiToolsQuery()
  const [createAiTools, { isLoading: creating }] = useCreateAiToolsMutation()
  const [updateAiTools, { isLoading: updating }] = useUpdateAiToolsMutation()
  const [deleteAiTools, { isLoading: deletingSection }] = useDeleteAiToolsMutation()
  const [addAiToolLogos] = useAddAiToolLogosMutation()
  const [updateAiTool] = useUpdateAiToolMutation()
  const [deleteAiTool] = useDeleteAiToolMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [newLogos, setNewLogos] = useState<NewLogo[]>([])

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

  // free blob previews on unmount
  useEffect(() => {
    return () => newLogos.forEach((l) => URL.revokeObjectURL(l.preview))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ============================================
  // HANDLERS
  // ============================================

  const setText = (name: TextKey, lang: Lang, value: string) => {
    setForm((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))
  }

  const handlePickLogos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    const valid = files.filter((f) => f.type.startsWith('image/'))

    if (valid.length !== files.length) toast.error('Only image files are allowed')

    setNewLogos((prev) => [
      ...prev,
      ...valid.map((file) => ({
        id: `${file.name}-${file.size}-${Math.random()}`,
        file,
        preview: URL.createObjectURL(file),
        status: 'active' as AiToolStatus,
      })),
    ])
    e.target.value = ''
  }

  const removeNewLogo = (id: string) =>
    setNewLogos((prev) => {
      const found = prev.find((l) => l.id === id)
      if (found) URL.revokeObjectURL(found.preview)
      return prev.filter((l) => l.id !== id)
    })

  const setNewLogoStatus = (id: string, status: AiToolStatus) => setNewLogos((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)))

  const clearNewLogos = () => {
    newLogos.forEach((l) => URL.revokeObjectURL(l.preview))
    setNewLogos([])
  }

  const appendLogos = (data: FormData) => {
    newLogos.forEach((l) => data.append('logos', l.file))
    if (newLogos.length) data.append('toolStatuses', JSON.stringify(newLogos.map((l) => l.status)))
    return data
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
        await updateAiTools({ id: item._id, data }).unwrap()
        if (newLogos.length) {
          await addAiToolLogos({ id: item._id, data: appendLogos(new FormData()) }).unwrap()
        }
        toast.success('AI Tools updated successfully')
      } else {
        await createAiTools(appendLogos(data)).unwrap()
        toast.success('AI Tools created successfully')
      }

      clearNewLogos()
      setSubmitted(false)
      // list refetches automatically (tags) and the effect above re-syncs the form
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleToggleStatus = async (toolId: string, current: AiToolStatus) => {
    if (!item) return
    const data = new FormData()
    data.append('status', current === 'active' ? 'inactive' : 'active')
    try {
      await updateAiTool({ id: item._id, toolId, data }).unwrap()
      toast.success('Status updated')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleReplaceLogo = async (toolId: string, file?: File) => {
    if (!item || !file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      return
    }
    const data = new FormData()
    data.append('logo', file)
    try {
      await updateAiTool({ id: item._id, toolId, data }).unwrap()
      toast.success('Logo updated successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteTool = async (toolId: string) => {
    if (!item || !window.confirm('Delete this logo?')) return
    try {
      await deleteAiTool({ id: item._id, toolId }).unwrap()
      toast.success('Logo deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteSection = async () => {
    if (!item || !window.confirm('Delete the whole AI Tools section and all its logos?')) return
    try {
      await deleteAiTools(item._id).unwrap()
      clearNewLogos()
      setForm(emptyForm())
      toast.success('AI Tools deleted successfully')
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
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader className="d-flex justify-content-between align-items-center">
          <CardTitle as="h4">AI Tools We Use</CardTitle>
          {item && (
            <button type="button" className="btn btn-sm btn-soft-danger" onClick={handleDeleteSection} disabled={deletingSection}>
              {deletingSection ? 'Deleting...' : 'Delete section'}
            </button>
          )}
        </CardHeader>

        <CardBody>
          {/* LANGUAGE TABS (text fields) */}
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

          {/* SAVED LOGOS (after the section is created) */}
          {item && (
            <>
              <h5 className="mt-4">Saved Logos</h5>
              {item.aiToolList?.length ? (
                <Row>
                  {item.aiToolList.map((tool) => (
                    <Col xl={3} lg={4} sm={6} key={tool._id} className="mb-3">
                      <div className="border rounded p-2 h-100">
                        <div className="bg-light rounded d-flex align-items-center justify-content-center mb-2" style={{ height: 100 }}>
                          {tool.logo ? (
                            // plain <img>: works with any Cloudinary domain
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={tool.logo} alt="logo" style={{ maxWidth: '100%', maxHeight: 80, objectFit: 'contain' }} />
                          ) : (
                            <span className="text-muted small">No logo</span>
                          )}
                        </div>

                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className={`badge ${tool.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>{tool.status}</span>
                          <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleToggleStatus(tool._id, tool.status)}>
                            {tool.status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>

                        <div className="d-flex justify-content-between align-items-center">
                          <label className="btn btn-sm btn-outline-secondary mb-0">
                            Change
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => {
                                handleReplaceLogo(tool._id, e.target.files?.[0])
                                e.target.value = ''
                              }}
                            />
                          </label>
                          <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => handleDeleteTool(tool._id)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              ) : (
                <p className="text-muted">No logos added yet.</p>
              )}
            </>
          )}

          {/* NEW LOGOS */}
          <div className="d-flex justify-content-between align-items-center mt-4 mb-2">
            <h5 className="mb-0">{item ? 'Add Logos' : 'Logos'}</h5>
            <label className="btn btn-sm btn-outline-primary mb-0">
              + Choose images
              <input type="file" accept="image/*" multiple hidden onChange={handlePickLogos} />
            </label>
          </div>

          {newLogos.length === 0 && <p className="text-muted">No new images selected.</p>}
          <Row>
            {newLogos.map((l) => (
              <Col xl={3} lg={4} sm={6} key={l.id} className="mb-3">
                <div className="border rounded p-2 h-100">
                  <div className="bg-light rounded d-flex align-items-center justify-content-center mb-2" style={{ height: 100 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={l.preview} alt={l.file.name} style={{ maxWidth: '100%', maxHeight: 80, objectFit: 'contain' }} />
                  </div>
                  <div className="d-flex gap-2">
                    <select
                      className="form-select form-select-sm"
                      value={l.status}
                      onChange={(e) => setNewLogoStatus(l.id, e.target.value as AiToolStatus)}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                    <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeNewLogo(l.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              </Col>
            ))}
          </Row>

          <button type="submit" className="btn btn-primary w-100 mt-3" disabled={busy}>
            {busy ? 'Please wait...' : item?._id ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default AITools
