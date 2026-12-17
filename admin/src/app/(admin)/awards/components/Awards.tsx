'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Modal, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import {
  useAddAwardMutation,
  useCreateAwardsMutation,
  useDeleteAwardMutation,
  useDeleteAwardsMutation,
  useGetAwardsQuery,
  useUpdateAwardMutation,
  useUpdateAwardsMutation,
} from '@/store/awardsApi'
import type { AwardStatus, IAward, ILocalizedText } from '@/store/awardsApi'

type Lang = 'en' | 'ar'

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (t?: ILocalizedText): ILocalizedText => ({ en: t?.en ?? '', ar: t?.ar ?? '' })
const trimText = (t: ILocalizedText): ILocalizedText => ({ en: t.en.trim(), ar: t.ar.trim() })

const errorMessage = (error: any) => error?.data?.message || 'Something went wrong'

// ============================================
// SECTION FORM CONFIG (keys must match the backend schema exactly)
// ============================================

type SectionKey = 'title' | 'highlightText' | 'subTitle'
type SectionField = { name: SectionKey; label: string; area?: boolean; min: number; hint?: string }
type SectionForm = Record<SectionKey, ILocalizedText>

const SECTION_FIELDS: SectionField[] = [
  { name: 'title', label: 'Title', min: 2 },
  { name: 'highlightText', label: 'Highlight Text', min: 1, hint: 'Coloured words in the title' },
  { name: 'subTitle', label: 'Sub-Title', area: true, min: 2 },
]

const emptySection = (): SectionForm => ({
  title: emptyText(),
  highlightText: emptyText(),
  subTitle: emptyText(),
})

const isSectionLangIncomplete = (form: SectionForm, lang: Lang) => SECTION_FIELDS.some((f) => form[f.name][lang].trim().length < f.min)

// ============================================
// AWARD FORM CONFIG
// ============================================

type AwardKey = 'yr' | 'title' | 'subTitle'
type AwardField = { name: AwardKey; label: string; area?: boolean; min: number; half?: boolean }
type AwardForm = Record<AwardKey, ILocalizedText> & { status: AwardStatus }

const AWARD_FIELDS: AwardField[] = [
  { name: 'yr', label: 'Year', min: 1, half: true },
  { name: 'title', label: 'Award Title', min: 2, half: true },
  { name: 'subTitle', label: 'Award Sub-Title', area: true, min: 2 },
]

const emptyAward = (): AwardForm => ({
  yr: emptyText(),
  title: emptyText(),
  subTitle: emptyText(),
  status: 'active',
})

const isAwardLangIncomplete = (form: AwardForm, lang: Lang) => AWARD_FIELDS.some((f) => form[f.name][lang].trim().length < f.min)

// ============================================
// SMALL UI PIECES
// ============================================

const StatusBadge = ({ status }: { status: AwardStatus }) => (
  <span className={`badge rounded-pill ${status === 'active' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
    <span className={`d-inline-block rounded-circle me-1 ${status === 'active' ? 'bg-success' : 'bg-secondary'}`} style={{ width: 6, height: 6 }} />
    {status === 'active' ? 'Active' : 'Inactive'}
  </span>
)

// ============================================
// AWARD MODAL (add + edit)
// ============================================

type AwardModalProps = {
  show: boolean
  onHide: () => void
  sectionId: string
  award: IAward | null // null = add mode
}

const AwardModal = ({ show, onHide, sectionId, award }: AwardModalProps) => {
  const [addAward, { isLoading: adding }] = useAddAwardMutation()
  const [updateAward, { isLoading: updating }] = useUpdateAwardMutation()

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<AwardForm>(emptyAward)

  const isEdit = !!award
  const busy = adding || updating

  // reset every time the modal opens
  useEffect(() => {
    if (!show) return
    setActiveLang('en')
    setSubmitted(false)
    setForm(
      award
        ? {
            yr: toText(award.yr),
            title: toText(award.title),
            subTitle: toText(award.subTitle),
            status: award.status ?? 'active',
          }
        : emptyAward(),
    )
  }, [show, award])

  const setText = (name: AwardKey, lang: Lang, value: string) => setForm((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation() // React events bubble through portals
    setSubmitted(true)

    const badLang = LANGS.find(({ lang }) => isAwardLangIncomplete(form, lang))
    if (badLang) {
      setActiveLang(badLang.lang)
      toast.error(`Please complete all fields in the ${badLang.label} tab`)
      return
    }

    const data = {
      yr: trimText(form.yr),
      title: trimText(form.title),
      subTitle: trimText(form.subTitle),
      status: form.status,
    }

    try {
      if (award) {
        await updateAward({ id: sectionId, awardId: award._id, data }).unwrap()
        toast.success('Award updated successfully')
      } else {
        await addAward({ id: sectionId, data }).unwrap()
        toast.success('Award added successfully')
      }
      onHide()
    } catch (error: any) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <Modal show={show} onHide={busy ? undefined : onHide} centered scrollable size="lg">
      <form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title as="h5">{isEdit ? 'Edit Award' : 'Add Award'}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {/* STATUS */}
          <div className="d-flex align-items-center justify-content-between gap-3 p-3 rounded bg-light mb-4">
            <div>
              <div className="fw-medium">Visibility</div>
              <div className="text-muted small">Inactive awards are hidden on the public site.</div>
            </div>
            <select
              className="form-select form-select-sm"
              style={{ maxWidth: 160 }}
              value={form.status}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as AwardStatus }))}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* TEXT FIELDS */}
          <Tab.Container activeKey={activeLang} onSelect={(k) => k && setActiveLang(k as Lang)}>
            <Nav variant="pills" className="mb-3 gap-2">
              {LANGS.map(({ lang, label }) => (
                <Nav.Item key={lang}>
                  <Nav.Link eventKey={lang} className="d-flex align-items-center gap-2 py-1 px-3">
                    {label}
                    {submitted && isAwardLangIncomplete(form, lang) && <span className="badge bg-danger">!</span>}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>

            <Tab.Content>
              {LANGS.map(({ lang, label }) => (
                <Tab.Pane eventKey={lang} key={lang}>
                  <Row>
                    {AWARD_FIELDS.map(({ name, label: fieldLabel, area, half }) => (
                      <Col md={half ? 6 : 12} key={name}>
                        <div className="mb-3">
                          <label className="form-label">
                            {fieldLabel} ({label})*
                          </label>
                          {area ? (
                            <textarea
                              rows={3}
                              dir={lang === 'ar' ? 'rtl' : 'ltr'}
                              className="form-control"
                              value={form[name][lang]}
                              onChange={(e) => setText(name, lang, e.target.value)}
                            />
                          ) : (
                            <input
                              type="text"
                              dir={lang === 'ar' ? 'rtl' : 'ltr'}
                              className="form-control"
                              value={form[name][lang]}
                              onChange={(e) => setText(name, lang, e.target.value)}
                            />
                          )}
                        </div>
                      </Col>
                    ))}
                  </Row>
                </Tab.Pane>
              ))}
            </Tab.Content>
          </Tab.Container>
        </Modal.Body>

        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={onHide} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving...' : isEdit ? 'Save changes' : 'Add award'}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}

// ============================================
// PAGE
// ============================================

const Awards = () => {
  const { data: list, isLoading } = useGetAwardsQuery()
  const [createAwards, { isLoading: creating }] = useCreateAwardsMutation()
  const [updateAwards, { isLoading: updating }] = useUpdateAwardsMutation()
  const [deleteAwards, { isLoading: deletingSection }] = useDeleteAwardsMutation()
  const [updateAward] = useUpdateAwardMutation()
  const [deleteAward] = useDeleteAwardMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<SectionForm>(emptySection)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<IAward | null>(null)
  const [busyAwardId, setBusyAwardId] = useState<string | null>(null)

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

  const setText = (name: SectionKey, lang: Lang, value: string) => {
    setForm((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)

    // manual validation (native `required` can't focus inputs inside a hidden tab)
    const badLang = LANGS.find(({ lang }) => isSectionLangIncomplete(form, lang))
    if (badLang) {
      setActiveLang(badLang.lang)
      toast.error(`Please complete all required fields in the ${badLang.label} tab`)
      return
    }

    const data = {
      title: trimText(form.title),
      highlightText: trimText(form.highlightText),
      subTitle: trimText(form.subTitle),
    }

    try {
      if (item) {
        await updateAwards({ id: item._id, data }).unwrap()
        toast.success('Awards updated successfully')
      } else {
        await createAwards(data).unwrap()
        toast.success('Awards created successfully. You can add awards now.')
      }

      setSubmitted(false)
      // list refetches automatically (tags) and the effect above re-syncs the form
    } catch (error: any) {
      toast.error(errorMessage(error))
    }
  }

  const handleDeleteSection = async () => {
    if (!item || !window.confirm('Delete the whole Awards section and all its awards?')) return
    try {
      await deleteAwards(item._id).unwrap()
      setForm(emptySection())
      toast.success('Awards deleted successfully')
    } catch (error: any) {
      toast.error(errorMessage(error))
    }
  }

  // ============================================
  // AWARD HANDLERS
  // ============================================

  const openAdd = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (award: IAward) => {
    setEditing(award)
    setModalOpen(true)
  }

  const handleToggleStatus = async (award: IAward) => {
    if (!item) return
    setBusyAwardId(award._id)
    try {
      await updateAward({
        id: item._id,
        awardId: award._id,
        data: { status: award.status === 'active' ? 'inactive' : 'active' },
      }).unwrap()
      toast.success('Status updated')
    } catch (error: any) {
      toast.error(errorMessage(error))
    } finally {
      setBusyAwardId(null)
    }
  }

  const handleDeleteAward = async (award: IAward) => {
    if (!item || !window.confirm(`Delete "${award.title?.en || 'this award'}"?`)) return
    setBusyAwardId(award._id)
    try {
      await deleteAward({ id: item._id, awardId: award._id }).unwrap()
      toast.success('Award deleted successfully')
    } catch (error: any) {
      toast.error(errorMessage(error))
    } finally {
      setBusyAwardId(null)
    }
  }

  // ============================================
  // RENDER
  // ============================================

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    )
  }

  const busy = creating || updating
  const awards = item?.awardsList ?? []

  const renderField = ({ name, label, area, hint }: SectionField, lang: Lang, langLabel: string) => {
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
          {hint && <div className="form-text">{hint}</div>}
        </div>
      </Col>
    )
  }

  return (
    <>
      {/* ================= SECTION TEXT ================= */}
      <form onSubmit={handleSubmit} noValidate>
        <Card className="mb-4">
          <CardHeader className="d-flex justify-content-between align-items-center">
            <div>
              <CardTitle as="h4" className="mb-0">
                Awards
              </CardTitle>
              <small className="text-muted">Heading content shown above the awards</small>
            </div>
            {item && (
              <button type="button" className="btn btn-sm btn-soft-danger" onClick={handleDeleteSection} disabled={deletingSection}>
                {deletingSection ? 'Deleting...' : 'Delete section'}
              </button>
            )}
          </CardHeader>

          <CardBody>
            <Tab.Container activeKey={activeLang} onSelect={(k) => k && setActiveLang(k as Lang)}>
              <Nav variant="pills" className="mb-3 gap-2">
                {LANGS.map(({ lang, label }) => (
                  <Nav.Item key={lang}>
                    <Nav.Link eventKey={lang} className="d-flex align-items-center gap-2 py-1 px-3">
                      {label}
                      {submitted && isSectionLangIncomplete(form, lang) && <span className="badge bg-danger">!</span>}
                    </Nav.Link>
                  </Nav.Item>
                ))}
              </Nav>

              <Tab.Content>
                {LANGS.map(({ lang, label }) => (
                  <Tab.Pane eventKey={lang} key={lang}>
                    <Row>{SECTION_FIELDS.map((f) => renderField(f, lang, label))}</Row>
                  </Tab.Pane>
                ))}
              </Tab.Content>
            </Tab.Container>

            <button type="submit" className="btn btn-primary w-100 mt-2" disabled={busy}>
              {busy ? 'Please wait...' : item?._id ? 'Save changes' : 'Create section'}
            </button>
          </CardBody>
        </Card>
      </form>

      {/* ================= AWARDS ================= */}
      <Card>
        <CardHeader className="d-flex justify-content-between align-items-center">
          <div>
            <CardTitle as="h4" className="mb-0">
              Awards List {item && <span className="badge bg-primary-subtle text-primary ms-1">{awards.length}</span>}
            </CardTitle>
            <small className="text-muted">Manage the awards shown in this section</small>
          </div>
          {item && (
            <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
              + Add award
            </button>
          )}
        </CardHeader>

        <CardBody>
          {!item ? (
            <div className="text-center text-muted py-5">
              <p className="mb-0">Create the section above first, then you can add awards.</p>
            </div>
          ) : awards.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted mb-3">No awards added yet.</p>
              <button type="button" className="btn btn-outline-primary" onClick={openAdd}>
                + Add your first award
              </button>
            </div>
          ) : (
            <Row>
              {awards.map((award) => {
                const rowBusy = busyAwardId === award._id
                return (
                  <Col xxl={3} xl={4} md={6} key={award._id} className="mb-4">
                    <div
                      className="border rounded-3 p-3 h-100 d-flex flex-column shadow-sm bg-body"
                      style={{ opacity: award.status === 'inactive' ? 0.65 : 1, transition: 'opacity .2s' }}>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="rounded-3 bg-primary-subtle text-primary px-3 py-2 text-center" style={{ minWidth: 72 }}>
                          <div className="fw-bold fs-5 lh-1">{award.yr?.en}</div>
                          <div dir="rtl" className="small">
                            {award.yr?.ar}
                          </div>
                        </div>
                        <StatusBadge status={award.status} />
                      </div>

                      <h6 className="mb-0">{award.title?.en}</h6>
                      <div dir="rtl" className="text-muted small mb-2">
                        {award.title?.ar}
                      </div>

                      <p
                        className="text-muted small mb-1"
                        style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {award.subTitle?.en}
                      </p>
                      <p
                        dir="rtl"
                        className="text-muted small mb-3"
                        style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {award.subTitle?.ar}
                      </p>

                      <div className="d-flex gap-2 mt-auto pt-2 border-top">
                        <button type="button" className="btn btn-sm btn-outline-primary flex-fill" onClick={() => openEdit(award)} disabled={rowBusy}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary flex-fill"
                          onClick={() => handleToggleStatus(award)}
                          disabled={rowBusy}>
                          {award.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => handleDeleteAward(award)} disabled={rowBusy}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </Col>
                )
              })}
            </Row>
          )}
        </CardBody>
      </Card>

      {/* ================= MODAL ================= */}
      {item && <AwardModal show={modalOpen} onHide={() => setModalOpen(false)} sectionId={item._id} award={editing} />}
    </>
  )
}

export default Awards
