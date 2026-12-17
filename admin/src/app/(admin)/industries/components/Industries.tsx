'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import {
  useCreateIndustriesSectionMutation,
  useCreateIndustryMutation,
  useDeleteIndustryMutation,
  useGetIndustriesQuery,
  useUpdateIndustriesSectionMutation,
  useUpdateIndustryMutation,
} from '@/store/industryApi'
import type { IIndustries, IIndustry, ILocalizedText } from '@/store/industryApi'

type Lang = 'en' | 'ar'
type TextKey = 'title' | 'highlightText' | 'subTitle' | 'shortDesc' | 'desc' | 'challengesTitle' | 'whyTitle'
type FormState = Record<TextKey, ILocalizedText>

type SectionKey = 'title' | 'highlightText' | 'subTitle'
type SectionState = Record<SectionKey, ILocalizedText>

// challenges and Why use only "label"; counter uses "label" and "value"
type ItemRow = { key: string; label: ILocalizedText; value: ILocalizedText }

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

// min values match the backend zod schema
const SECTION_FIELDS: { name: SectionKey; label: string; min: number }[] = [
  { name: 'title', label: 'Title', min: 2 },
  { name: 'highlightText', label: 'Highlight Text', min: 1 },
  { name: 'subTitle', label: 'Sub-Title', min: 2 },
]

const FIELDS: { name: TextKey; label: string; min: number; area?: boolean; optional?: boolean }[] = [
  { name: 'title', label: 'Title', min: 2 },
  { name: 'highlightText', label: 'Highlight Text', min: 1 },
  { name: 'subTitle', label: 'Sub-Title', min: 2 },
  { name: 'shortDesc', label: 'Short Description', min: 2, area: true },
  { name: 'desc', label: 'Description', min: 1, area: true, optional: true },
  { name: 'challengesTitle', label: 'Challenges Title', min: 2 },
  { name: 'whyTitle', label: 'Why Title', min: 2 },
]

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (t?: ILocalizedText): ILocalizedText => ({ en: t?.en ?? '', ar: t?.ar ?? '' })
const trimText = (t: ILocalizedText): ILocalizedText => ({ en: t.en.trim(), ar: t.ar.trim() })
const isMissing = (t: ILocalizedText) => !t.en.trim() || !t.ar.trim()
const uid = () => Math.random().toString(36).slice(2)

const emptySection = (): SectionState => ({
  title: emptyText(),
  highlightText: emptyText(),
  subTitle: emptyText(),
})

const emptyForm = (): FormState => ({
  title: emptyText(),
  highlightText: emptyText(),
  subTitle: emptyText(),
  shortDesc: emptyText(),
  desc: emptyText(),
  challengesTitle: emptyText(),
  whyTitle: emptyText(),
})

const emptyRow = (): ItemRow => ({ key: uid(), label: emptyText(), value: emptyText() })

const toRows = (items?: { label: ILocalizedText; value?: ILocalizedText }[]): ItemRow[] =>
  (items ?? []).map((i) => ({ key: uid(), label: toText(i.label), value: toText(i.value) }))

const ImageInput = ({ existingUrl, onFile }: { existingUrl?: string; onFile: (file: File) => void }) => {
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
      <label className="form-label">Industry Image*</label>
      <input type="file" accept="image/*" className="form-control" onChange={handleFile} />
      {preview && (
        <div className="border rounded p-2 bg-light mt-2" style={{ maxWidth: 240 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Industry" style={{ width: '100%', height: 120, objectFit: 'contain' }} />
        </div>
      )}
    </div>
  )
}

// editable list used for challenges, Why and counter
const RowList = ({
  heading,
  rows,
  withValue,
  onChange,
}: {
  heading: string
  rows: ItemRow[]
  withValue?: boolean
  onChange: (rows: ItemRow[]) => void
}) => {
  const inputs = (row: ItemRow, field: 'label' | 'value', placeholder: string) =>
    LANGS.map(({ lang, label }) => (
      <Col md={6} key={`${field}-${lang}`}>
        <input
          type="text"
          className="form-control mb-2"
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          placeholder={`${placeholder} (${label})`}
          value={row[field][lang]}
          onChange={(e) => onChange(rows.map((r) => (r.key === row.key ? { ...r, [field]: { ...r[field], [lang]: e.target.value } } : r)))}
        />
      </Col>
    ))

  return (
    <div className="mb-4">
      <h5>{heading}</h5>
      {rows.map((row) => (
        <div key={row.key} className="d-flex gap-2 align-items-start">
          <Row className="flex-grow-1">
            {inputs(row, 'label', 'Label')}
            {withValue && inputs(row, 'value', 'Value')}
          </Row>
          <button type="button" className="btn btn-soft-danger" onClick={() => onChange(rows.filter((r) => r.key !== row.key))}>
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => onChange([...rows, emptyRow()])}>
        Add item
      </button>
    </div>
  )
}

/* =====================  SECTION TITLE FORM  ===================== */

const SectionForm = ({ section }: { section: IIndustries | null }) => {
  const [createSection, { isLoading: creating }] = useCreateIndustriesSectionMutation()
  const [updateSection, { isLoading: updating }] = useUpdateIndustriesSectionMutation()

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

/* =====================  INDUSTRIES  ===================== */

const Industries = () => {
  const { data: section, isLoading } = useGetIndustriesQuery()
  const [createIndustry, { isLoading: creating }] = useCreateIndustryMutation()
  const [updateIndustry, { isLoading: updating }] = useUpdateIndustryMutation()
  const [deleteIndustry] = useDeleteIndustryMutation()

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [editing, setEditing] = useState<IIndustry | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [imgFile, setImgFile] = useState<File | null>(null)
  const [challenges, setChallenges] = useState<ItemRow[]>(() => [emptyRow()])
  const [why, setWhy] = useState<ItemRow[]>(() => [emptyRow()])
  const [counter, setCounter] = useState<ItemRow[]>(() => [emptyRow()])
  const [formKey, setFormKey] = useState(0) // remounts the file input

  const busy = creating || updating

  const resetForm = () => {
    setEditing(null)
    setForm(emptyForm())
    setImgFile(null)
    setChallenges([emptyRow()])
    setWhy([emptyRow()])
    setCounter([emptyRow()])
    setActiveLang('en')
    setFormKey((k) => k + 1)
  }

  const startEdit = (item: IIndustry) => {
    setEditing(item)
    setForm({
      title: toText(item.title),
      highlightText: toText(item.highlightText),
      subTitle: toText(item.subTitle),
      shortDesc: toText(item.shortDesc),
      desc: toText(item.desc),
      challengesTitle: toText(item.challengesTitle),
      whyTitle: toText(item.whyTitle),
    })
    setChallenges(toRows(item.challenges))
    setWhy(toRows(item.Why))
    setCounter(toRows(item.counter))
    setImgFile(null)
    setFormKey((k) => k + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasDesc = () => !!(form.desc.en.trim() || form.desc.ar.trim())

  const validate = () => {
    if (!section) return 'Please create the section title first'

    const badLang = LANGS.find(({ lang }) => FIELDS.some((f) => (!f.optional || hasDesc()) && form[f.name][lang].trim().length < f.min))
    if (badLang) {
      setActiveLang(badLang.lang)
      return `Please complete all required fields in the ${badLang.label} tab`
    }
    if (!editing && !imgFile) return 'Please choose an image'
    if (challenges.some((r) => isMissing(r.label))) return 'Every challenge needs a label in both languages'
    if (why.some((r) => isMissing(r.label))) return 'Every "Why" item needs a label in both languages'
    if (counter.some((r) => isMissing(r.label) || isMissing(r.value))) return 'Every counter needs a label and value in both languages'
    return ''
  }

  const buildFormData = () => {
    const data = new FormData()

    FIELDS.forEach(({ name, optional }) => {
      if (optional && !hasDesc()) return // backend rejects an empty description
      data.append(`${name}[en]`, form[name].en.trim())
      data.append(`${name}[ar]`, form[name].ar.trim())
    })

    // arrays go as JSON strings (the controller uses parseJson)
    data.append('challenges', JSON.stringify(challenges.map((r) => ({ label: trimText(r.label) }))))
    data.append('Why', JSON.stringify(why.map((r) => ({ label: trimText(r.label) }))))
    data.append('counter', JSON.stringify(counter.map((r) => ({ label: trimText(r.label), value: trimText(r.value) }))))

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
        await updateIndustry({ industryId: editing._id, data: buildFormData() }).unwrap()
        toast.success('Industry updated successfully')
      } else {
        await createIndustry(buildFormData()).unwrap()
        toast.success('Industry created successfully')
      }
      resetForm()
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  const handleDelete = async (item: IIndustry) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'This industry and its image will be deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    })
    if (!result.isConfirmed) return

    try {
      await deleteIndustry(item._id).unwrap()
      if (editing?._id === item._id) resetForm()
      toast.success('Industry deleted successfully')
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>

  const industries = section?.industry?.filter((i) => !i.isDeleted) ?? []

  return (
    <>
      {/* Section title (title, highlightText, subTitle) */}
      <SectionForm section={section ?? null} />

      <form onSubmit={handleSubmit} key={formKey}>
        <Card>
          <CardHeader>
            <CardTitle as="h4">{editing ? 'Edit Industry' : 'Add Industry'}</CardTitle>
          </CardHeader>

          <CardBody>
            {!section && <div className="alert alert-warning">Create the section title above before adding industries.</div>}

            <ImageInput existingUrl={editing?.img} onFile={setImgFile} />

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

            <RowList heading="Challenges" rows={challenges} onChange={setChallenges} />
            <RowList heading="Why" rows={why} onChange={setWhy} />
            <RowList heading="Counter" rows={counter} onChange={setCounter} withValue />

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
          <CardTitle as="h4">Saved Industries</CardTitle>
        </CardHeader>
        <CardBody>
          {industries.length ? (
            <Row>
              {industries.map((item) => (
                <Col xl={3} lg={4} sm={6} key={item._id} className="mb-3">
                  <div className="border rounded p-2 h-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.img}
                      alt={item.title?.en}
                      className="bg-light rounded mb-2"
                      style={{ width: '100%', height: 120, objectFit: 'contain' }}
                    />
                    <div className="fw-semibold mb-2">{item.title?.en}</div>
                    <div className="d-flex justify-content-between">
                      <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => startEdit(item)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => handleDelete(item)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          ) : (
            <p className="text-muted">No industries added yet.</p>
          )}
        </CardBody>
      </Card>
    </>
  )
}

export default Industries
