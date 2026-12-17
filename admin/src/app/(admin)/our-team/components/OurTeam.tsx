'use client'

import {
  ILocalizedText,
  ITeamMember,
  MemberStatus,
  useAddTeamMemberMutation,
  useCreateTeamMutation,
  useDeleteTeamMemberMutation,
  useDeleteTeamMutation,
  useGetTeamQuery,
  useUpdateTeamMemberMutation,
  useUpdateTeamMutation,
} from '@/store/teamApi'
import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Modal, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'

type Lang = 'en' | 'ar'

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (t?: ILocalizedText): ILocalizedText => ({ en: t?.en ?? '', ar: t?.ar ?? '' })

const errorMessage = (error: any) => error?.data?.message || 'Something went wrong'

// ============================================
// SECTION FORM CONFIG (keys must match the backend schema exactly)
// ============================================

type SectionKey = 'badge' | 'title' | 'highlightText' | 'subTitle'
type SectionField = { name: SectionKey; label: string; area?: boolean; min: number; hint?: string }
type SectionForm = Record<SectionKey, ILocalizedText>

const SECTION_FIELDS: SectionField[] = [
  { name: 'badge', label: 'Badge', min: 2, hint: 'Small label above the title' },
  { name: 'title', label: 'Title', min: 2 },
  { name: 'highlightText', label: 'Highlight Text', min: 1, hint: 'Coloured words in the title' },
  { name: 'subTitle', label: 'Sub-Title', area: true, min: 2 },
]

const emptySection = (): SectionForm => ({
  badge: emptyText(),
  title: emptyText(),
  highlightText: emptyText(),
  subTitle: emptyText(),
})

const isSectionLangIncomplete = (form: SectionForm, lang: Lang) => SECTION_FIELDS.some((f) => form[f.name][lang].trim().length < f.min)

// ============================================
// MEMBER FORM CONFIG
// ============================================

type MemberKey = 'name' | 'designation'
type MemberField = { name: MemberKey; label: string; area?: boolean }
type MemberForm = Record<MemberKey, ILocalizedText> & { status: MemberStatus }

const MEMBER_MIN = 2

const MEMBER_FIELDS: MemberField[] = [
  { name: 'name', label: 'Name' },
  { name: 'designation', label: 'Designation' },
]

const emptyMember = (): MemberForm => ({
  name: emptyText(),
  designation: emptyText(),
  status: 'active',
})

const isMemberLangIncomplete = (form: MemberForm, lang: Lang) => MEMBER_FIELDS.some((f) => form[f.name][lang].trim().length < MEMBER_MIN)

// ============================================
// SMALL UI PIECES
// ============================================

const StatusBadge = ({ status }: { status: MemberStatus }) => (
  <span className={`badge rounded-pill ${status === 'active' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
    <span className={`d-inline-block rounded-circle me-1 ${status === 'active' ? 'bg-success' : 'bg-secondary'}`} style={{ width: 6, height: 6 }} />
    {status === 'active' ? 'Active' : 'Inactive'}
  </span>
)

const Avatar = ({ src, name, size = 88 }: { src?: string; name?: string; size?: number }) =>
  src ? (
    // plain <img>: works with blob: URLs and any Cloudinary domain
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={name || 'team member'} className="rounded-circle border" style={{ width: size, height: size, objectFit: 'cover' }} />
  ) : (
    <div
      className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-semibold"
      style={{ width: size, height: size, fontSize: size / 2.6 }}>
      {(name?.trim()?.[0] || '?').toUpperCase()}
    </div>
  )

// ============================================
// MEMBER MODAL (add + edit)
// ============================================

type MemberModalProps = {
  show: boolean
  onHide: () => void
  sectionId: string
  member: ITeamMember | null // null = add mode
}

const MemberModal = ({ show, onHide, sectionId, member }: MemberModalProps) => {
  const [addMember, { isLoading: adding }] = useAddTeamMemberMutation()
  const [updateMember, { isLoading: updating }] = useUpdateTeamMemberMutation()

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<MemberForm>(emptyMember)
  const [imgFile, setImgFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')

  const isEdit = !!member
  const busy = adding || updating

  // reset every time the modal opens
  useEffect(() => {
    if (!show) return
    setActiveLang('en')
    setSubmitted(false)
    setImgFile(null)
    setPreview(member?.img || '')
    setForm(
      member
        ? {
            name: toText(member.name),
            designation: toText(member.designation),

            status: member.status ?? 'active',
          }
        : emptyMember(),
    )
  }, [show, member])

  // free blob previews
  useEffect(() => {
    return () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const setText = (name: MemberKey, lang: Lang, value: string) => setForm((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))

  const handlePickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      e.target.value = ''
      return
    }

    setImgFile(file)
    setPreview(URL.createObjectURL(file))
    e.target.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation() // React events bubble through portals
    setSubmitted(true)

    const badLang = LANGS.find(({ lang }) => isMemberLangIncomplete(form, lang))
    if (badLang) {
      setActiveLang(badLang.lang)
      toast.error(`Please complete all fields in the ${badLang.label} tab (min ${MEMBER_MIN} characters)`)
      return
    }

    try {
      const data = new FormData()
      MEMBER_FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, form[name].en.trim())
        data.append(`${name}[ar]`, form[name].ar.trim())
      })
      data.append('status', form.status)
      if (imgFile) data.append('img', imgFile)

      if (member) {
        await updateMember({ id: sectionId, memberId: member._id, data }).unwrap()
        toast.success('Member updated successfully')
      } else {
        await addMember({ id: sectionId, data }).unwrap()
        toast.success('Member added successfully')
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
          <Modal.Title as="h5">{isEdit ? 'Edit Member' : 'Add Member'}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {/* PHOTO + STATUS */}
          <div className="d-flex flex-wrap align-items-center gap-3 p-3 rounded bg-light mb-4">
            <Avatar src={preview} name={form.name.en} size={80} />
            <div className="flex-grow-1">
              <label className="btn btn-sm btn-outline-primary mb-1">
                {preview ? 'Change photo' : 'Upload photo'}
                <input type="file" accept="image/*" hidden onChange={handlePickImage} />
              </label>
              <div className="text-muted small">Optional. Square images look best.</div>
            </div>
            <div style={{ minWidth: 160 }}>
              <label className="form-label small mb-1">Status</label>
              <select
                className="form-select form-select-sm"
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as MemberStatus }))}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* TEXT FIELDS */}
          <Tab.Container activeKey={activeLang} onSelect={(k) => k && setActiveLang(k as Lang)}>
            <Nav variant="pills" className="mb-3 gap-2">
              {LANGS.map(({ lang, label }) => (
                <Nav.Item key={lang}>
                  <Nav.Link eventKey={lang} className="d-flex align-items-center gap-2 py-1 px-3">
                    {label}
                    {submitted && isMemberLangIncomplete(form, lang) && <span className="badge bg-danger">!</span>}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>

            <Tab.Content>
              {LANGS.map(({ lang, label }) => (
                <Tab.Pane eventKey={lang} key={lang}>
                  <Row>
                    {MEMBER_FIELDS.map(({ name, label: fieldLabel, area }) => (
                      <Col md={area ? 12 : 6} key={name}>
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
            {busy ? 'Saving...' : isEdit ? 'Save changes' : 'Add member'}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}

// ============================================
// PAGE
// ============================================

const OurTeam = () => {
  const { data: list, isLoading } = useGetTeamQuery()
  const [createTeam, { isLoading: creating }] = useCreateTeamMutation()
  const [updateTeam, { isLoading: updating }] = useUpdateTeamMutation()
  const [deleteTeam, { isLoading: deletingSection }] = useDeleteTeamMutation()
  const [updateMember] = useUpdateTeamMemberMutation()
  const [deleteMember] = useDeleteTeamMemberMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<SectionForm>(emptySection)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ITeamMember | null>(null)
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null)

  // ============================================
  // LOAD EXISTING DATA
  // ============================================

  useEffect(() => {
    if (!item) return

    setForm({
      badge: toText(item.badge),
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

    try {
      const data = new FormData()
      SECTION_FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, form[name].en.trim())
        data.append(`${name}[ar]`, form[name].ar.trim())
      })

      if (item) {
        await updateTeam({ id: item._id, data }).unwrap()
        toast.success('Our Team updated successfully')
      } else {
        await createTeam(data).unwrap()
        toast.success('Our Team created successfully. You can add members now.')
      }

      setSubmitted(false)
      // list refetches automatically (tags) and the effect above re-syncs the form
    } catch (error: any) {
      toast.error(errorMessage(error))
    }
  }

  const handleDeleteSection = async () => {
    if (!item || !window.confirm('Delete the whole Our Team section and all its members?')) return
    try {
      await deleteTeam(item._id).unwrap()
      setForm(emptySection())
      toast.success('Our Team deleted successfully')
    } catch (error: any) {
      toast.error(errorMessage(error))
    }
  }

  // ============================================
  // MEMBER HANDLERS
  // ============================================

  const openAdd = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (member: ITeamMember) => {
    setEditing(member)
    setModalOpen(true)
  }

  const handleToggleStatus = async (member: ITeamMember) => {
    if (!item) return
    const data = new FormData()
    data.append('status', member.status === 'active' ? 'inactive' : 'active')
    setBusyMemberId(member._id)
    try {
      await updateMember({ id: item._id, memberId: member._id, data }).unwrap()
      toast.success('Status updated')
    } catch (error: any) {
      toast.error(errorMessage(error))
    } finally {
      setBusyMemberId(null)
    }
  }

  const handleDeleteMember = async (member: ITeamMember) => {
    if (!item || !window.confirm(`Delete ${member.name?.en || 'this member'}?`)) return
    setBusyMemberId(member._id)
    try {
      await deleteMember({ id: item._id, memberId: member._id }).unwrap()
      toast.success('Member deleted successfully')
    } catch (error: any) {
      toast.error(errorMessage(error))
    } finally {
      setBusyMemberId(null)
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
  const members = item?.ledershipList ?? []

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
                Our Team
              </CardTitle>
              <small className="text-muted">Heading content shown above the team members</small>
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

      {/* ================= MEMBERS ================= */}
      <Card>
        <CardHeader className="d-flex justify-content-between align-items-center">
          <div>
            <CardTitle as="h4" className="mb-0">
              Team Members {item && <span className="badge bg-primary-subtle text-primary ms-1">{members.length}</span>}
            </CardTitle>
            <small className="text-muted">Manage the people shown in this section</small>
          </div>
          {item && (
            <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
              + Add member
            </button>
          )}
        </CardHeader>

        <CardBody>
          {!item ? (
            <div className="text-center text-muted py-5">
              <p className="mb-0">Create the section above first, then you can add team members.</p>
            </div>
          ) : members.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted mb-3">No team members added yet.</p>
              <button type="button" className="btn btn-outline-primary" onClick={openAdd}>
                + Add your first member
              </button>
            </div>
          ) : (
            <Row>
              {members.map((member) => {
                const rowBusy = busyMemberId === member._id
                return (
                  <Col xxl={3} xl={4} md={6} key={member._id} className="mb-4">
                    <div
                      className="border rounded-3 p-3 h-100 d-flex flex-column shadow-sm bg-body"
                      style={{ opacity: member.status === 'inactive' ? 0.65 : 1, transition: 'opacity .2s' }}>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <Avatar src={member.img} name={member.name?.en} />
                        <StatusBadge status={member.status} />
                      </div>

                      <h6 className="mb-0">{member.name?.en}</h6>
                      <div dir="rtl" className="text-muted small mb-2">
                        {member.name?.ar}
                      </div>

                      <div className="text-primary small fw-medium">{member.designation?.en}</div>
                      <div dir="rtl" className="text-muted small mb-2">
                        {member.designation?.ar}
                      </div>

                      <div className="d-flex gap-2 mt-auto pt-2 border-top">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary flex-fill"
                          onClick={() => openEdit(member)}
                          disabled={rowBusy}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary flex-fill"
                          onClick={() => handleToggleStatus(member)}
                          disabled={rowBusy}>
                          {member.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => handleDeleteMember(member)} disabled={rowBusy}>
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
      {item && <MemberModal show={modalOpen} onHide={() => setModalOpen(false)} sectionId={item._id} member={editing} />}
    </>
  )
}

export default OurTeam
