'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Modal, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import {
  useAddReviewMutation,
  useCreateTestimonialsMutation,
  useDeleteReviewMutation,
  useDeleteTestimonialsMutation,
  useGetTestimonialsQuery,
  useUpdateReviewMutation,
  useUpdateTestimonialsMutation,
} from '@/store/testimonialsApi'
import type { ILocalizedText, IReview, ReviewStatus } from '@/store/testimonialsApi'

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
// REVIEW FORM CONFIG
// ============================================

type ReviewKey = 'name' | 'designation' | 'desc'
type ReviewField = { name: ReviewKey; label: string; area?: boolean; min: number }
type ReviewForm = Record<ReviewKey, ILocalizedText> & { starRating: number; status: ReviewStatus }

const REVIEW_FIELDS: ReviewField[] = [
  { name: 'name', label: 'Name', min: 2 },
  { name: 'designation', label: 'Designation', min: 2 },
  { name: 'desc', label: 'Review', area: true, min: 5 },
]

const emptyReview = (): ReviewForm => ({
  name: emptyText(),
  designation: emptyText(),
  desc: emptyText(),
  starRating: 5,
  status: 'active',
})

const isReviewLangIncomplete = (form: ReviewForm, lang: Lang) => REVIEW_FIELDS.some((f) => form[f.name][lang].trim().length < f.min)

// ============================================
// STYLES (modern testimonial card)
// ============================================

const CARD_STYLES = `
.t-card {
  position: relative;
  overflow: hidden;
  background: var(--bs-body-bg);
  border: 1px solid var(--bs-border-color);
  border-radius: 1rem;
  transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease, opacity .2s ease;
}
.t-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 28px rgba(16, 24, 40, 0.10);
  border-color: var(--bs-primary-border-subtle, #b6d4fe);
}
.t-card::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 4px;
  background: linear-gradient(90deg, var(--bs-primary), #7c5cff);
}
.t-card.is-inactive { opacity: .65; }
.t-card.is-inactive::before { background: var(--bs-secondary-bg, #e9ecef); }
.t-quote {
  position: absolute;
  top: 14px;
  right: 22px;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 90px;
  line-height: 1;
  color: var(--bs-primary);
  opacity: .08;
  pointer-events: none;
  user-select: none;
}
.t-text {
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.7;
}
.t-avatar-ring {
  padding: 2px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--bs-primary), #7c5cff);
  display: inline-flex;
}
.t-avatar-ring > * { border: 2px solid var(--bs-body-bg) !important; }
.t-actions { opacity: .9; }
`

// ============================================
// SMALL UI PIECES
// ============================================

const StatusBadge = ({ status }: { status: ReviewStatus }) => (
  <span className={`badge rounded-pill ${status === 'active' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
    <span className={`d-inline-block rounded-circle me-1 ${status === 'active' ? 'bg-success' : 'bg-secondary'}`} style={{ width: 6, height: 6 }} />
    {status === 'active' ? 'Active' : 'Inactive'}
  </span>
)

const Avatar = ({ src, name, size = 64 }: { src?: string; name?: string; size?: number }) =>
  src ? (
    // plain <img>: works with blob: URLs and any Cloudinary domain
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={name || 'reviewer'} className="rounded-circle border" style={{ width: size, height: size, objectFit: 'cover' }} />
  ) : (
    <div
      className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-semibold"
      style={{ width: size, height: size, fontSize: size / 2.6 }}>
      {(name?.trim()?.[0] || '?').toUpperCase()}
    </div>
  )

// read-only stars (cards) or clickable stars (when onChange is given)
const Stars = ({ value, onChange, size = 18 }: { value: number; onChange?: (v: number) => void; size?: number }) => (
  <span className="d-inline-flex align-items-center" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => {
      const filled = n <= value
      const star = (
        <span style={{ fontSize: size, lineHeight: 1, color: filled ? '#f5b301' : '#d0d5dd' }} aria-hidden="true">
          ★
        </span>
      )
      return onChange ? (
        <button
          key={n}
          type="button"
          className="btn btn-link p-0 me-1 text-decoration-none"
          onClick={() => onChange(n)}
          aria-label={`Set rating to ${n}`}>
          {star}
        </button>
      ) : (
        <span key={n} className="me-1">
          {star}
        </span>
      )
    })}
  </span>
)

// ============================================
// REVIEW MODAL (add + edit)
// ============================================

type ReviewModalProps = {
  show: boolean
  onHide: () => void
  sectionId: string
  review: IReview | null // null = add mode
}

const ReviewModal = ({ show, onHide, sectionId, review }: ReviewModalProps) => {
  const [addReview, { isLoading: adding }] = useAddReviewMutation()
  const [updateReview, { isLoading: updating }] = useUpdateReviewMutation()

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<ReviewForm>(emptyReview)
  const [imgFile, setImgFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')

  const isEdit = !!review
  const busy = adding || updating

  // reset every time the modal opens
  useEffect(() => {
    if (!show) return
    setActiveLang('en')
    setSubmitted(false)
    setImgFile(null)
    setPreview(review?.img || '')
    setForm(
      review
        ? {
            name: toText(review.name),
            designation: toText(review.designation),
            desc: toText(review.desc),
            starRating: review.starRating ?? 5,
            status: review.status ?? 'active',
          }
        : emptyReview(),
    )
  }, [show, review])

  // free blob previews
  useEffect(() => {
    return () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const setText = (name: ReviewKey, lang: Lang, value: string) => setForm((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))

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

    const badLang = LANGS.find(({ lang }) => isReviewLangIncomplete(form, lang))
    if (badLang) {
      setActiveLang(badLang.lang)
      toast.error(`Please complete all fields in the ${badLang.label} tab (the review needs at least 5 characters)`)
      return
    }

    try {
      const data = new FormData()
      REVIEW_FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, form[name].en.trim())
        data.append(`${name}[ar]`, form[name].ar.trim())
      })
      data.append('starRating', String(form.starRating))
      data.append('status', form.status)
      if (imgFile) data.append('img', imgFile)

      if (review) {
        await updateReview({ id: sectionId, reviewId: review._id, data }).unwrap()
        toast.success('Review updated successfully')
      } else {
        await addReview({ id: sectionId, data }).unwrap()
        toast.success('Review added successfully')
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
          <Modal.Title as="h5">{isEdit ? 'Edit Review' : 'Add Review'}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {/* PHOTO + RATING + STATUS */}
          <div className="d-flex flex-wrap align-items-center gap-3 p-3 rounded bg-light mb-4">
            <Avatar src={preview} name={form.name.en} size={80} />
            <div className="flex-grow-1">
              <label className="btn btn-sm btn-outline-primary mb-1">
                {preview ? 'Change photo' : 'Upload photo'}
                <input type="file" accept="image/*" hidden onChange={handlePickImage} />
              </label>
              <div className="text-muted small">Optional. Square images look best.</div>
            </div>
            <div>
              <label className="form-label small mb-1 d-block">Rating</label>
              <Stars value={form.starRating} onChange={(v) => setForm((prev) => ({ ...prev, starRating: v }))} size={26} />
            </div>
            <div style={{ minWidth: 150 }}>
              <label className="form-label small mb-1">Status</label>
              <select
                className="form-select form-select-sm"
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as ReviewStatus }))}>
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
                    {submitted && isReviewLangIncomplete(form, lang) && <span className="badge bg-danger">!</span>}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>

            <Tab.Content>
              {LANGS.map(({ lang, label }) => (
                <Tab.Pane eventKey={lang} key={lang}>
                  <Row>
                    {REVIEW_FIELDS.map(({ name, label: fieldLabel, area }) => (
                      <Col md={area ? 12 : 6} key={name}>
                        <div className="mb-3">
                          <label className="form-label">
                            {fieldLabel} ({label})*
                          </label>
                          {area ? (
                            <textarea
                              rows={4}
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
            {busy ? 'Saving...' : isEdit ? 'Save changes' : 'Add review'}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  )
}

// ============================================
// REVIEW CARD (English only, modern look)
// ============================================

type ReviewCardProps = {
  review: IReview
  busy: boolean
  onEdit: () => void
  onToggle: () => void
  onDelete: () => void
}

const ReviewCard = ({ review, busy, onEdit, onToggle, onDelete }: ReviewCardProps) => {
  const inactive = review.status === 'inactive'

  return (
    <div className={`t-card h-100 d-flex flex-column p-4 ${inactive ? 'is-inactive' : ''}`}>
      <span className="t-quote" aria-hidden="true">
        &ldquo;
      </span>

      {/* rating + status */}
      <div className="d-flex justify-content-between align-items-center mb-3 mt-1">
        <Stars value={review.starRating} size={17} />
        <StatusBadge status={review.status} />
      </div>

      {/* review text */}
      <p className="t-text text-body-secondary mb-4">{review.desc?.en}</p>

      {/* reviewer */}
      <div className="d-flex align-items-center gap-3 mt-auto pb-3">
        <span className="t-avatar-ring">
          <Avatar src={review.img} name={review.name?.en} size={52} />
        </span>
        <div className="min-w-0">
          <h6 className="mb-0 text-truncate">{review.name?.en}</h6>
          <div className="text-primary small fw-medium text-truncate">{review.designation?.en}</div>
        </div>
      </div>

      {/* actions */}
      <div className="t-actions d-flex gap-2 pt-3 border-top">
        <button type="button" className="btn btn-sm btn-outline-primary flex-fill" onClick={onEdit} disabled={busy}>
          Edit
        </button>
        <button type="button" className="btn btn-sm btn-outline-secondary flex-fill" onClick={onToggle} disabled={busy}>
          {inactive ? 'Activate' : 'Deactivate'}
        </button>
        <button type="button" className="btn btn-sm btn-soft-danger" onClick={onDelete} disabled={busy}>
          Delete
        </button>
      </div>
    </div>
  )
}

// ============================================
// PAGE
// ============================================

const Testimonials = () => {
  const { data: list, isLoading } = useGetTestimonialsQuery()
  const [createTestimonials, { isLoading: creating }] = useCreateTestimonialsMutation()
  const [updateTestimonials, { isLoading: updating }] = useUpdateTestimonialsMutation()
  const [deleteTestimonials, { isLoading: deletingSection }] = useDeleteTestimonialsMutation()
  const [updateReview] = useUpdateReviewMutation()
  const [deleteReview] = useDeleteReviewMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<SectionForm>(emptySection)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<IReview | null>(null)
  const [busyReviewId, setBusyReviewId] = useState<string | null>(null)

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

    try {
      const data = new FormData()
      SECTION_FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, form[name].en.trim())
        data.append(`${name}[ar]`, form[name].ar.trim())
      })

      if (item) {
        await updateTestimonials({ id: item._id, data }).unwrap()
        toast.success('Testimonials updated successfully')
      } else {
        await createTestimonials(data).unwrap()
        toast.success('Testimonials created successfully. You can add reviews now.')
      }

      setSubmitted(false)
      // list refetches automatically (tags) and the effect above re-syncs the form
    } catch (error: any) {
      toast.error(errorMessage(error))
    }
  }

  const handleDeleteSection = async () => {
    if (!item || !window.confirm('Delete the whole Testimonials section and all its reviews?')) return
    try {
      await deleteTestimonials(item._id).unwrap()
      setForm(emptySection())
      toast.success('Testimonials deleted successfully')
    } catch (error: any) {
      toast.error(errorMessage(error))
    }
  }

  // ============================================
  // REVIEW HANDLERS
  // ============================================

  const openAdd = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (review: IReview) => {
    setEditing(review)
    setModalOpen(true)
  }

  const handleToggleStatus = async (review: IReview) => {
    if (!item) return
    const data = new FormData()
    data.append('status', review.status === 'active' ? 'inactive' : 'active')
    setBusyReviewId(review._id)
    try {
      await updateReview({ id: item._id, reviewId: review._id, data }).unwrap()
      toast.success('Status updated')
    } catch (error: any) {
      toast.error(errorMessage(error))
    } finally {
      setBusyReviewId(null)
    }
  }

  const handleDeleteReview = async (review: IReview) => {
    if (!item || !window.confirm(`Delete the review by ${review.name?.en || 'this person'}?`)) return
    setBusyReviewId(review._id)
    try {
      await deleteReview({ id: item._id, reviewId: review._id }).unwrap()
      toast.success('Review deleted successfully')
    } catch (error: any) {
      toast.error(errorMessage(error))
    } finally {
      setBusyReviewId(null)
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
  const reviews = item?.reviewList ?? []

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
      <style>{CARD_STYLES}</style>

      {/* ================= SECTION TEXT ================= */}
      <form onSubmit={handleSubmit} noValidate>
        <Card className="mb-4">
          <CardHeader className="d-flex justify-content-between align-items-center">
            <div>
              <CardTitle as="h4" className="mb-0">
                Testimonials
              </CardTitle>
              <small className="text-muted">Heading content shown above the reviews</small>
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

      {/* ================= REVIEWS ================= */}
      <Card>
        <CardHeader className="d-flex justify-content-between align-items-center">
          <div>
            <CardTitle as="h4" className="mb-0">
              Reviews {item && <span className="badge bg-primary-subtle text-primary ms-1">{reviews.length}</span>}
            </CardTitle>
            <small className="text-muted">Manage the customer reviews shown in this section</small>
          </div>
          {item && (
            <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
              + Add review
            </button>
          )}
        </CardHeader>

        <CardBody>
          {!item ? (
            <div className="text-center text-muted py-5">
              <p className="mb-0">Create the section above first, then you can add reviews.</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted mb-3">No reviews added yet.</p>
              <button type="button" className="btn btn-outline-primary" onClick={openAdd}>
                + Add your first review
              </button>
            </div>
          ) : (
            <Row>
              {reviews.map((review) => (
                <Col xxl={4} md={6} key={review._id} className="mb-4">
                  <ReviewCard
                    review={review}
                    busy={busyReviewId === review._id}
                    onEdit={() => openEdit(review)}
                    onToggle={() => handleToggleStatus(review)}
                    onDelete={() => handleDeleteReview(review)}
                  />
                </Col>
              ))}
            </Row>
          )}
        </CardBody>
      </Card>

      {/* ================= MODAL ================= */}
      {item && <ReviewModal show={modalOpen} onHide={() => setModalOpen(false)} sectionId={item._id} review={editing} />}
    </>
  )
}

export default Testimonials
