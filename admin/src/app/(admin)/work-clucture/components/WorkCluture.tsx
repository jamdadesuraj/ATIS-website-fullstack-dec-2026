'use client'

import {
  ILocalizedText,
  ImageStatus,
  useAddWorkCultureImagesMutation,
  useCreateWorkCultureMutation,
  useDeleteWorkCultureImageMutation,
  useDeleteWorkCultureMutation,
  useGetWorkCultureQuery,
  useUpdateWorkCultureImageMutation,
  useUpdateWorkCultureMutation,
} from '@/store/workCltureApi'
import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'title' | 'highlightText' | 'subTitle'

type FieldConfig = { name: TextKey; label: string; area?: boolean; min: number }

type FormState = Record<TextKey, ILocalizedText>

type NewImage = { id: string; file: File; preview: string; status: ImageStatus }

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

const WorkCluture = () => {
  const { data: list, isLoading } = useGetWorkCultureQuery()
  const [createWorkCulture, { isLoading: creating }] = useCreateWorkCultureMutation()
  const [updateWorkCulture, { isLoading: updating }] = useUpdateWorkCultureMutation()
  const [deleteWorkCulture, { isLoading: deletingSection }] = useDeleteWorkCultureMutation()
  const [addWorkCultureImages] = useAddWorkCultureImagesMutation()
  const [updateWorkCultureImage] = useUpdateWorkCultureImageMutation()
  const [deleteWorkCultureImage] = useDeleteWorkCultureImageMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [newImages, setNewImages] = useState<NewImage[]>([])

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
    return () => newImages.forEach((i) => URL.revokeObjectURL(i.preview))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ============================================
  // HANDLERS
  // ============================================

  const setText = (name: TextKey, lang: Lang, value: string) => {
    setForm((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))
  }

  const handlePickImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    const valid = files.filter((f) => f.type.startsWith('image/'))

    if (valid.length !== files.length) toast.error('Only image files are allowed')

    setNewImages((prev) => [
      ...prev,
      ...valid.map((file) => ({
        id: `${file.name}-${file.size}-${Math.random()}`,
        file,
        preview: URL.createObjectURL(file),
        status: 'active' as ImageStatus,
      })),
    ])
    e.target.value = ''
  }

  const removeNewImage = (id: string) =>
    setNewImages((prev) => {
      const found = prev.find((i) => i.id === id)
      if (found) URL.revokeObjectURL(found.preview)
      return prev.filter((i) => i.id !== id)
    })

  const setNewImageStatus = (id: string, status: ImageStatus) => setNewImages((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)))

  const clearNewImages = () => {
    newImages.forEach((i) => URL.revokeObjectURL(i.preview))
    setNewImages([])
  }

  const appendImages = (data: FormData) => {
    newImages.forEach((i) => data.append('imgs', i.file))
    if (newImages.length) data.append('imgStatuses', JSON.stringify(newImages.map((i) => i.status)))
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
        await updateWorkCulture({ id: item._id, data }).unwrap()
        if (newImages.length) {
          await addWorkCultureImages({ id: item._id, data: appendImages(new FormData()) }).unwrap()
        }
        toast.success('Work culture updated successfully')
      } else {
        await createWorkCulture(appendImages(data)).unwrap()
        toast.success('Work culture created successfully')
      }

      clearNewImages()
      setSubmitted(false)
      // list refetches automatically (tags) and the effect above re-syncs the form
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleToggleStatus = async (imageId: string, current: ImageStatus) => {
    if (!item) return
    const data = new FormData()
    data.append('status', current === 'active' ? 'inactive' : 'active')
    try {
      await updateWorkCultureImage({ id: item._id, imageId, data }).unwrap()
      toast.success('Status updated')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleReplaceImage = async (imageId: string, file?: File) => {
    if (!item || !file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      return
    }
    const data = new FormData()
    data.append('img', file)
    try {
      await updateWorkCultureImage({ id: item._id, imageId, data }).unwrap()
      toast.success('Image updated successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteImage = async (imageId: string) => {
    if (!item || !window.confirm('Delete this image?')) return
    try {
      await deleteWorkCultureImage({ id: item._id, imageId }).unwrap()
      toast.success('Image deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteSection = async () => {
    if (!item || !window.confirm('Delete the whole Work Culture section and all its images?')) return
    try {
      await deleteWorkCulture(item._id).unwrap()
      clearNewImages()
      setForm(emptyForm())
      toast.success('Work culture deleted successfully')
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
          <CardTitle as="h4">Work Culture</CardTitle>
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

          {/* SAVED IMAGES (after the section is created) */}
          {item && (
            <>
              <h5 className="mt-4">Saved Images</h5>
              {item.imgList?.length ? (
                <Row>
                  {item.imgList.map((image) => (
                    <Col xl={3} lg={4} sm={6} key={image._id} className="mb-3">
                      <div className="border rounded p-2 h-100">
                        <div className="bg-light rounded d-flex align-items-center justify-content-center mb-2" style={{ height: 100 }}>
                          {image.img ? (
                            // plain <img>: works with any Cloudinary domain
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={image.img} alt="work culture" style={{ maxWidth: '100%', maxHeight: 80, objectFit: 'contain' }} />
                          ) : (
                            <span className="text-muted small">No image</span>
                          )}
                        </div>

                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className={`badge ${image.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>{image.status}</span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleToggleStatus(image._id, image.status)}>
                            {image.status === 'active' ? 'Deactivate' : 'Activate'}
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
                                handleReplaceImage(image._id, e.target.files?.[0])
                                e.target.value = ''
                              }}
                            />
                          </label>
                          <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => handleDeleteImage(image._id)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              ) : (
                <p className="text-muted">No images added yet.</p>
              )}
            </>
          )}

          {/* NEW IMAGES */}
          <div className="d-flex justify-content-between align-items-center mt-4 mb-2">
            <h5 className="mb-0">{item ? 'Add Images' : 'Images'}</h5>
            <label className="btn btn-sm btn-outline-primary mb-0">
              + Choose images
              <input type="file" accept="image/*" multiple hidden onChange={handlePickImages} />
            </label>
          </div>

          {newImages.length === 0 && <p className="text-muted">No new images selected.</p>}
          <Row>
            {newImages.map((i) => (
              <Col xl={3} lg={4} sm={6} key={i.id} className="mb-3">
                <div className="border rounded p-2 h-100">
                  <div className="bg-light rounded d-flex align-items-center justify-content-center mb-2" style={{ height: 100 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={i.preview} alt={i.file.name} style={{ maxWidth: '100%', maxHeight: 80, objectFit: 'contain' }} />
                  </div>
                  <div className="d-flex gap-2">
                    <select
                      className="form-select form-select-sm"
                      value={i.status}
                      onChange={(e) => setNewImageStatus(i.id, e.target.value as ImageStatus)}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                    <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeNewImage(i.id)}>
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

export default WorkCluture
