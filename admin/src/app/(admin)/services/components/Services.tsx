'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import {
  MAX_IMAGES,
  useCreateServiceMutation,
  useCreateServicesSectionMutation,
  useDeleteServiceMutation,
  useGetServicesQuery,
  useUpdateServiceMutation,
  useUpdateServicesSectionMutation,
} from '@/store/servicesApi'
import type { ILocalizedText, IService } from '@/store/servicesApi'

type Lang = 'en' | 'ar'
type TextKey = 'serviceName' | 'subTitle' | 'shortDesc' | 'desc' | 'StrategyTitle' | 'StrategySubTitle'
type FormState = Record<TextKey, ILocalizedText>

type SectionKey = 'title' | 'highlightText' | 'subTitle'
type SectionState = Record<SectionKey, ILocalizedText>

type IncludeRow = { key: string; label: ILocalizedText }
type StrategyRow = { key: string; title: ILocalizedText; img: string; file: File | null }

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const SECTION_FIELDS: { name: SectionKey; label: string; min: number }[] = [
  { name: 'title', label: 'Title', min: 2 },
  { name: 'highlightText', label: 'Highlight Text', min: 1 },
  { name: 'subTitle', label: 'Sub-Title', min: 2 },
]

const FIELDS: { name: TextKey; label: string; area?: boolean; optional?: boolean }[] = [
  { name: 'serviceName', label: 'Service Name' },
  { name: 'subTitle', label: 'Sub-Title' },
  { name: 'shortDesc', label: 'Short Description', area: true },
  { name: 'desc', label: 'Description', area: true, optional: true },
  { name: 'StrategyTitle', label: 'Strategy Title' },
  { name: 'StrategySubTitle', label: 'Strategy Sub-Title' },
]

const MIN_LENGTH = 2
const MAX_STRATEGY = MAX_IMAGES - 1 // one image is used by the service itself

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (t?: ILocalizedText): ILocalizedText => ({ en: t?.en ?? '', ar: t?.ar ?? '' })
const isShort = (t: ILocalizedText) => LANGS.some(({ lang }) => t[lang].trim().length < MIN_LENGTH)
const uid = () => Math.random().toString(36).slice(2)

const emptySection = (): SectionState => ({
  title: emptyText(),
  highlightText: emptyText(),
  subTitle: emptyText(),
})

const emptyForm = (): FormState => ({
  serviceName: emptyText(),
  subTitle: emptyText(),
  shortDesc: emptyText(),
  desc: emptyText(),
  StrategyTitle: emptyText(),
  StrategySubTitle: emptyText(),
})

const emptyInclude = (): IncludeRow => ({ key: uid(), label: emptyText() })
const emptyStrategy = (): StrategyRow => ({ key: uid(), title: emptyText(), img: '', file: null })

const ImageInput = ({ label, existingUrl, onFile }: { label: string; existingUrl?: string; onFile: (file: File) => void }) => {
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
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt={label} style={{ width: '100%', height: 120, objectFit: 'contain' }} />
        </div>
      )}
    </div>
  )
}

/* =====================  SECTION TITLE FORM  ===================== */

const SectionForm = ({ section }: { section: { title: ILocalizedText; highlightText: ILocalizedText; subTitle: ILocalizedText } | null }) => {
  const [createSection, { isLoading: creating }] = useCreateServicesSectionMutation()
  const [updateSection, { isLoading: updating }] = useUpdateServicesSectionMutation()

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [form, setForm] = useState<SectionState>(emptySection)

  // fill the form when the saved section loads / changes
  useEffect(() => {
    if (!section) return
    setForm({
      title: toText(section.title),
      highlightText: toText(section.highlightText),
      subTitle: toText(section.subTitle),
    })
  }, [section])

  const busy = creating || updating

  const validate = () => {
    const badLang = LANGS.find(({ lang }) => SECTION_FIELDS.some((f) => form[f.name][lang].trim().length < f.min))
    if (badLang) {
      setActiveLang(badLang.lang)
      return `Please complete all fields in the ${badLang.label} tab`
    }
    return ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const error = validate()
    if (error) {
      toast.error(error)
      return
    }

    const trimText = (t: ILocalizedText) => ({ en: t.en.trim(), ar: t.ar.trim() })
    const body = {
      title: trimText(form.title),
      highlightText: trimText(form.highlightText),
      subTitle: trimText(form.subTitle),
    }

    try {
      if (section) {
        await updateSection(body).unwrap()
        toast.success('Section title updated successfully')
      } else {
        await createSection(body).unwrap()
        toast.success('Section title created successfully')
      }
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-3">
      <Card>
        <CardHeader>
          <CardTitle as="h4">Section Title</CardTitle>
        </CardHeader>

        <CardBody>
          <Tab.Container activeKey={activeLang} onSelect={(k) => k && setActiveLang(k as Lang)}>
            <Nav variant="tabs" className="mb-3">
              {LANGS.map(({ lang, label }) => (
                <Nav.Item key={lang}>
                  <Nav.Link eventKey={lang}>{label}</Nav.Link>
                </Nav.Item>
              ))}
            </Nav>

            <Tab.Content>
              {LANGS.map(({ lang, label }) => (
                <Tab.Pane eventKey={lang} key={lang}>
                  <Row>
                    {SECTION_FIELDS.map(({ name, label: fieldLabel }) => (
                      <Col md={4} key={name} className="mb-3">
                        <label className="form-label">
                          {fieldLabel} ({label})*
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          dir={lang === 'ar' ? 'rtl' : 'ltr'}
                          value={form[name][lang]}
                          onChange={(e) => {
                            const { value } = e.target
                            setForm((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))
                          }}
                        />
                      </Col>
                    ))}
                  </Row>
                </Tab.Pane>
              ))}
            </Tab.Content>
          </Tab.Container>

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Please wait...' : section ? 'Update Title' : 'Create Title'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

/* =====================  SERVICES  ===================== */

const Services = () => {
  const { data: section, isLoading } = useGetServicesQuery()
  const [createService, { isLoading: creating }] = useCreateServiceMutation()
  const [updateService, { isLoading: updating }] = useUpdateServiceMutation()
  const [deleteService] = useDeleteServiceMutation()

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [editing, setEditing] = useState<IService | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [imgFile, setImgFile] = useState<File | null>(null)
  const [includes, setIncludes] = useState<IncludeRow[]>(() => [emptyInclude()])
  const [strategy, setStrategy] = useState<StrategyRow[]>(() => [emptyStrategy()])
  const [formKey, setFormKey] = useState(0) // remounts the file inputs

  const busy = creating || updating

  const resetForm = () => {
    setEditing(null)
    setForm(emptyForm())
    setImgFile(null)
    setIncludes([emptyInclude()])
    setStrategy([emptyStrategy()])
    setActiveLang('en')
    setFormKey((k) => k + 1)
  }

  const startEdit = (s: IService) => {
    setEditing(s)
    setForm({
      serviceName: toText(s.serviceName),
      subTitle: toText(s.subTitle),
      shortDesc: toText(s.shortDesc),
      desc: toText(s.desc),
      StrategyTitle: toText(s.StrategyTitle),
      StrategySubTitle: toText(s.StrategySubTitle),
    })
    setIncludes(s.includes?.length ? s.includes.map((i) => ({ key: uid(), label: toText(i.label) })) : [emptyInclude()])
    setStrategy(s.Strategy?.length ? s.Strategy.map((i) => ({ key: uid(), title: toText(i.title), img: i.img, file: null })) : [emptyStrategy()])
    setImgFile(null)
    setFormKey((k) => k + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const patchStrategy = (key: string, patch: Partial<StrategyRow>) => setStrategy((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  const validate = () => {
    if (!section) return 'Please create the section title first'

    const badLang = LANGS.find(({ lang }) => FIELDS.some((f) => !f.optional && form[f.name][lang].trim().length < MIN_LENGTH))
    if (badLang) {
      setActiveLang(badLang.lang)
      return `Please complete all required fields in the ${badLang.label} tab`
    }
    if (!editing && !imgFile) return 'Please choose a service image'
    if (includes.some((i) => isShort(i.label))) return 'Every included item needs a label in both languages'
    if (strategy.some((s) => isShort(s.title))) return 'Every strategy item needs a title in both languages'
    if (strategy.some((s) => !s.img && !s.file)) return 'Every strategy item needs an image'
    return ''
  }

  // Field names must match your backend (multer + zod)
  const buildFormData = () => {
    const data = new FormData()
    const appendText = (name: string, value: ILocalizedText) => {
      data.append(`${name}[en]`, value.en.trim())
      data.append(`${name}[ar]`, value.ar.trim())
    }

    FIELDS.forEach(({ name, optional }) => {
      // on update, send an empty optional field so it can be cleared
      if (optional && !editing && !form[name].en.trim() && !form[name].ar.trim()) return
      appendText(name, form[name])
    })

    const trimText = (t: ILocalizedText) => ({ en: t.en.trim(), ar: t.ar.trim() })

    // arrays go as JSON strings (the controller uses parseJson)
    data.append('includes', JSON.stringify(includes.map((item) => ({ label: trimText(item.label) }))))
    data.append(
      'Strategy',
      JSON.stringify(
        // no "img" means: take the next uploaded file
        strategy.map((item) => (item.file ? { title: trimText(item.title) } : { title: trimText(item.title), img: item.img })),
      ),
    )

    // append order must match the order of the items above
    strategy.forEach((item) => {
      if (item.file) data.append('strategyImages', item.file)
    })

    if (imgFile) data.append('img', imgFile)
    return data
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const error = validate()
    if (error) {
      toast.error(error)
      return
    }

    try {
      if (editing) {
        await updateService({ serviceId: editing._id, data: buildFormData() }).unwrap()
        toast.success('Service updated successfully')
      } else {
        await createService(buildFormData()).unwrap()
        toast.success('Service created successfully')
      }
      resetForm()
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  const handleDelete = async (s: IService) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'This service and its images will be deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    })
    if (!result.isConfirmed) return

    try {
      await deleteService(s._id).unwrap()
      if (editing?._id === s._id) resetForm()
      toast.success('Service deleted successfully')
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>

  const services = section?.service?.filter((s) => !s.isDeleted) ?? []

  const bilingualInputs = (value: ILocalizedText, placeholder: string, onChange: (v: ILocalizedText) => void) =>
    LANGS.map(({ lang, label }) => (
      <Col md={6} key={lang}>
        <input
          type="text"
          className="form-control mb-2"
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          placeholder={`${placeholder} (${label})`}
          value={value[lang]}
          onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
        />
      </Col>
    ))

  return (
    <>
      {/* Section title (title, highlightText, subTitle) */}
      <SectionForm section={section ?? null} />

      <form onSubmit={handleSubmit} key={formKey}>
        <Card>
          <CardHeader>
            <CardTitle as="h4">{editing ? 'Edit Service' : 'Add Service'}</CardTitle>
          </CardHeader>

          <CardBody>
            {!section && <div className="alert alert-warning">Create the section title above before adding services.</div>}

            <ImageInput label="Service Image*" existingUrl={editing?.img} onFile={setImgFile} />

            <Tab.Container activeKey={activeLang} onSelect={(k) => k && setActiveLang(k as Lang)}>
              <Nav variant="tabs" className="mb-3">
                {LANGS.map(({ lang, label }) => (
                  <Nav.Item key={lang}>
                    <Nav.Link eventKey={lang}>{label}</Nav.Link>
                  </Nav.Item>
                ))}
              </Nav>

              <Tab.Content>
                {LANGS.map(({ lang, label }) => (
                  <Tab.Pane eventKey={lang} key={lang}>
                    <Row>
                      {FIELDS.map(({ name, label: fieldLabel, area, optional }) => {
                        const common = {
                          className: 'form-control',
                          dir: lang === 'ar' ? 'rtl' : 'ltr',
                          value: form[name][lang],
                          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                            const { value } = e.target
                            setForm((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))
                          },
                        }
                        return (
                          <Col md={area ? 12 : 6} key={name} className="mb-3">
                            <label className="form-label">
                              {fieldLabel} ({label}){optional ? '' : '*'}
                            </label>
                            {area ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
                          </Col>
                        )
                      })}
                    </Row>
                  </Tab.Pane>
                ))}
              </Tab.Content>
            </Tab.Container>

            <h5 className="mt-2">Includes</h5>
            {includes.map((item) => (
              <div key={item.key} className="d-flex gap-2 align-items-start">
                <Row className="flex-grow-1">
                  {bilingualInputs(item.label, 'Label', (label) =>
                    setIncludes((rows) => rows.map((r) => (r.key === item.key ? { ...r, label } : r))),
                  )}
                </Row>
                <button
                  type="button"
                  className="btn btn-soft-danger"
                  disabled={includes.length === 1}
                  onClick={() => setIncludes((rows) => rows.filter((r) => r.key !== item.key))}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" className="btn btn-sm btn-outline-primary mb-4" onClick={() => setIncludes((r) => [...r, emptyInclude()])}>
              Add item
            </button>

            <h5>Strategy</h5>
            {strategy.map((item, index) => (
              <div key={item.key} className="border rounded p-3 mb-3">
                <Row>{bilingualInputs(item.title, 'Title', (title) => patchStrategy(item.key, { title }))}</Row>
                <ImageInput label={`Image ${index + 1}*`} existingUrl={item.img} onFile={(file) => patchStrategy(item.key, { file })} />
                <button
                  type="button"
                  className="btn btn-sm btn-soft-danger"
                  disabled={strategy.length === 1}
                  onClick={() => setStrategy((rows) => rows.filter((r) => r.key !== item.key))}>
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-sm btn-outline-primary mb-4"
              disabled={strategy.length >= MAX_STRATEGY}
              onClick={() => setStrategy((r) => [...r, emptyStrategy()])}>
              Add strategy
            </button>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary flex-grow-1" disabled={busy || !section}>
                {busy ? 'Please wait...' : editing ? 'Update' : 'Create'}
              </button>
              {editing && (
                <button type="button" className="btn btn-outline-secondary" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </CardBody>
        </Card>
      </form>

      <Card className="mt-3">
        <CardHeader>
          <CardTitle as="h4">Saved Services</CardTitle>
        </CardHeader>
        <CardBody>
          {services.length ? (
            <Row>
              {services.map((s) => (
                <Col xl={3} lg={4} sm={6} key={s._id} className="mb-3">
                  <div className="border rounded p-2 h-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={s.img}
                      alt={s.serviceName?.en}
                      className="bg-light rounded mb-2"
                      style={{ width: '100%', height: 120, objectFit: 'contain' }}
                    />
                    <div className="fw-semibold mb-2">{s.serviceName?.en}</div>
                    <div className="d-flex justify-content-between">
                      <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => startEdit(s)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => handleDelete(s)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          ) : (
            <p className="text-muted">No services added yet.</p>
          )}
        </CardBody>
      </Card>
    </>
  )
}

export default Services
