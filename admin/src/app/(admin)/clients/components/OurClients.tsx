'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import {
  useAddClientLogosMutation,
  useCreateOurClientsMutation,
  useDeleteClientMutation,
  useDeleteOurClientsMutation,
  useGetOurClientsQuery,
  useUpdateClientMutation,
  useUpdateOurClientsMutation,
} from '@/store/ourClientsApi'
import type { ClientStatus, ILocalizedText } from '@/store/ourClientsApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'title' | 'highlightText' | 'subTitle'

type FieldConfig = { name: TextKey; label: string; area?: boolean; min: number }

type FormState = Record<TextKey, ILocalizedText>

type NewLogo = { id: string; file: File; preview: string; status: ClientStatus }

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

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

const isLangIncomplete = (form: FormState, lang: Lang) => FIELDS.some((f) => form[f.name][lang].trim().length < f.min)

// ============================================
// PAGE
// ============================================

const OurClients = () => {
  const { data: list, isLoading } = useGetOurClientsQuery()
  const [createOurClients, { isLoading: creating }] = useCreateOurClientsMutation()
  const [updateOurClients, { isLoading: updating }] = useUpdateOurClientsMutation()
  const [deleteOurClients, { isLoading: deletingSection }] = useDeleteOurClientsMutation()
  const [addClientLogos] = useAddClientLogosMutation()
  const [updateClient] = useUpdateClientMutation()
  const [deleteClient] = useDeleteClientMutation()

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
        status: 'active' as ClientStatus,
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

  const setNewLogoStatus = (id: string, status: ClientStatus) => setNewLogos((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)))

  const clearNewLogos = () => {
    newLogos.forEach((l) => URL.revokeObjectURL(l.preview))
    setNewLogos([])
  }

  const appendLogos = (data: FormData) => {
    newLogos.forEach((l) => data.append('logos', l.file))
    if (newLogos.length) data.append('clientStatuses', JSON.stringify(newLogos.map((l) => l.status)))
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
        await updateOurClients({ id: item._id, data }).unwrap()
        if (newLogos.length) {
          await addClientLogos({ id: item._id, data: appendLogos(new FormData()) }).unwrap()
        }
        toast.success('Our Clients updated successfully')
      } else {
        await createOurClients(appendLogos(data)).unwrap()
        toast.success('Our Clients created successfully')
      }

      clearNewLogos()
      setSubmitted(false)
      // list refetches automatically (tags) and the effect above re-syncs the form
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleToggleStatus = async (clientId: string, current: ClientStatus) => {
    if (!item) return
    const data = new FormData()
    data.append('status', current === 'active' ? 'inactive' : 'active')
    try {
      await updateClient({ id: item._id, clientId, data }).unwrap()
      toast.success('Status updated')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleReplaceLogo = async (clientId: string, file?: File) => {
    if (!item || !file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      return
    }
    const data = new FormData()
    data.append('logo', file)
    try {
      await updateClient({ id: item._id, clientId, data }).unwrap()
      toast.success('Logo updated successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteClient = async (clientId: string) => {
    if (!item || !(await confirmDelete('This logo will be deleted permanently.'))) return
    try {
      await deleteClient({ id: item._id, clientId }).unwrap()
      toast.success('Logo deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteSection = async () => {
    if (!item || !(await confirmDelete('The whole Our Clients section and all its logos will be deleted permanently.'))) return
    try {
      await deleteOurClients(item._id).unwrap()
      clearNewLogos()
      setForm(emptyForm())
      toast.success('Our Clients deleted successfully')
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
          <CardTitle as="h4">Our Clients</CardTitle>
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
              {item.clientList?.length ? (
                <Row>
                  {item.clientList.map((client) => (
                    <Col xl={3} lg={4} sm={6} key={client._id} className="mb-3">
                      <div className="border rounded p-2 h-100">
                        <div className="bg-light rounded d-flex align-items-center justify-content-center mb-2" style={{ height: 100 }}>
                          {client.logo ? (
                            // plain <img>: works with any Cloudinary domain
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={client.logo} alt="logo" style={{ maxWidth: '100%', maxHeight: 80, objectFit: 'contain' }} />
                          ) : (
                            <span className="text-muted small">No logo</span>
                          )}
                        </div>

                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className={`badge ${client.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>{client.status}</span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleToggleStatus(client._id, client.status)}>
                            {client.status === 'active' ? 'Deactivate' : 'Activate'}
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
                                handleReplaceLogo(client._id, e.target.files?.[0])
                                e.target.value = ''
                              }}
                            />
                          </label>
                          <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => handleDeleteClient(client._id)}>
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
                      onChange={(e) => setNewLogoStatus(l.id, e.target.value as ClientStatus)}>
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

export default OurClients
