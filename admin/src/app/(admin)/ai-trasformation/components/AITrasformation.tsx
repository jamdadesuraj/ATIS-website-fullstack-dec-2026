'use client'

import React, { useEffect, useState } from 'react'
import { Badge, Card, CardBody, CardHeader, CardTitle, Col, Nav, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'

import AddAITrasformation from './AddAITrasformation'
import EditAITrasformation from './EditAITrasformation'
import {
  IAITrasformation,
  IAITrasformations,
  ILocalizedText,
  useCreateAITrasformationSectionMutation,
  useDeleteTrasformationMutation,
  useGetAITrasformationQuery,
  useUpdateAITrasformationSectionMutation,
} from '@/store/aiTrasformationApi'

type Lang = 'en' | 'ar'
type SectionKey = 'title' | 'highlightText' | 'subTitle'
type SectionState = Record<SectionKey, ILocalizedText>

const LANG_TABS: { key: Lang; label: string }[] = [
  { key: 'en', label: 'English' },
  { key: 'ar', label: 'العربية (Arabic)' },
]

// min values match the backend zod schema
const SECTION_FIELDS: { name: SectionKey; label: string; min: number }[] = [
  { name: 'title', label: 'Title', min: 2 },
  { name: 'highlightText', label: 'Highlight Text', min: 1 },
  { name: 'subTitle', label: 'Sub-Title', min: 2 },
]

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (v?: ILocalizedText): ILocalizedText => ({ en: v?.en ?? '', ar: v?.ar ?? '' })
const trimText = (v: ILocalizedText): ILocalizedText => ({ en: v.en.trim(), ar: v.ar.trim() })

const emptySection = (): SectionState => ({
  title: emptyText(),
  highlightText: emptyText(),
  subTitle: emptyText(),
})

// Text for the selected language (falls back to English)
const t = (value: ILocalizedText | undefined, lang: Lang) => value?.[lang] || value?.en || ''

const clamp = (lines: number): React.CSSProperties => ({
  display: '-webkit-box',
  WebkitLineClamp: lines,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
})

const NoImage = ({ height }: { height: number | string }) => (
  <div className="d-flex align-items-center justify-content-center text-muted bg-light" style={{ height, width: '100%' }}>
    <IconifyIcon icon="solar:gallery-broken" className="fs-1" />
  </div>
)

/* ---------------- Section title form ---------------- */

const SectionForm = ({ section }: { section: IAITrasformation | null }) => {
  const [createSection, { isLoading: creating }] = useCreateAITrasformationSectionMutation()
  const [updateSection, { isLoading: updating }] = useUpdateAITrasformationSectionMutation()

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
    const badLang = LANG_TABS.find(({ key }) => SECTION_FIELDS.some((f) => form[f.name][key].trim().length < f.min))
    if (badLang) {
      setActiveLang(badLang.key)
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
    <form onSubmit={handleSubmit}>
      <Card className="border-0 shadow-sm mb-3">
        <CardHeader>
          <CardTitle as="h4">Section Title</CardTitle>
        </CardHeader>

        <CardBody>
          <Nav variant="tabs" activeKey={activeLang} onSelect={(k) => k && setActiveLang(k as Lang)} className="mb-3">
            {LANG_TABS.map((tab) => (
              <Nav.Item key={tab.key}>
                <Nav.Link eventKey={tab.key} as="button" type="button">
                  {tab.label}
                </Nav.Link>
              </Nav.Item>
            ))}
          </Nav>

          <Row>
            {SECTION_FIELDS.map(({ name, label }) => (
              <Col md={4} key={name} className="mb-3">
                <label className="form-label">{label}*</label>
                <input
                  type="text"
                  className="form-control"
                  dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                  value={form[name][activeLang]}
                  onChange={(e) => {
                    const { value } = e.target
                    setForm((prev) => ({ ...prev, [name]: { ...prev[name], [activeLang]: value } }))
                  }}
                />
              </Col>
            ))}
          </Row>

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Please wait...' : section ? 'Update Title' : 'Create Title'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

/* ---------------- Strategy mini card (Discover / Plan / ...) ---------------- */

const StrategyTile = ({ index, name, img, lang }: { index: number; name?: ILocalizedText; img?: string; lang: Lang }) => (
  <div
    className="position-relative rounded-3 overflow-hidden"
    style={{ aspectRatio: '3 / 4', background: 'linear-gradient(160deg, #1b2a5a, #0b1230)' }}>
    {img && (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={img} alt={t(name, lang)} className="w-100 h-100" style={{ objectFit: 'cover' }} />
    )}

    {/* number pill */}
    <span
      className="position-absolute top-0 start-0 m-2 px-2 rounded-pill text-white fw-semibold"
      style={{ fontSize: 11, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}>
      {String(index + 1).padStart(2, '0')}
    </span>

    {/* name */}
    <div
      className="position-absolute bottom-0 start-0 end-0 p-2 text-white fw-semibold"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      style={{ fontSize: 13, background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }}>
      {t(name, lang)}
    </div>
  </div>
)

/* ---------------- One AI Trasformation card ---------------- */

const AICard = ({ item, index, lang, onDelete }: { item: IAITrasformations; index: number; lang: Lang; onDelete: (id: string) => void }) => {
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  const align = lang === 'ar' ? 'text-end' : ''

  return (
    <Card className="h-100 border-0 shadow-sm rounded-4 overflow-hidden">
      {/* ---------- Banner image + overlays ---------- */}
      <div className="position-relative" style={{ height: 200 }}>
        {item.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.img} alt={t(item.title, lang)} className="w-100 h-100" style={{ objectFit: 'cover' }} />
        ) : (
          <NoImage height={200} />
        )}

        {/* dark fade so the badges stay readable */}
        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.45), transparent 55%)' }}
        />

        {/* left: number + status */}
        <div className="position-absolute top-0 start-0 m-3 d-flex align-items-center gap-2">
          <span className="badge rounded-pill bg-dark bg-opacity-75">#{index + 1}</span>
          <Badge bg={item.status === 'active' ? 'success' : 'secondary'} className="rounded-pill text-capitalize d-flex align-items-center gap-1">
            <span className="d-inline-block rounded-circle bg-white" style={{ width: 6, height: 6 }} />
            {item.status}
          </Badge>
        </div>

        {/* right: actions */}
        <div className="position-absolute top-0 end-0 m-3 d-flex gap-2">
          <EditAITrasformation item={item} />
          <button type="button" className="btn btn-soft-danger btn-sm" onClick={() => onDelete(item._id)} aria-label="Delete">
            <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
          </button>
        </div>
      </div>

      <CardBody className="p-4 d-flex flex-column gap-4">
        {/* ---------- Heading ---------- */}
        <div dir={dir} className={align}>
          <h5 className="fw-bold mb-1" style={clamp(2)}>
            {t(item.title, lang) || '-'}
          </h5>
          <p className="text-muted small mb-0" style={clamp(2)}>
            {t(item.subTitle, lang) || '-'}
          </p>
        </div>

        {/* ---------- Overview + What's Included ---------- */}
        <div className="rounded-3 border p-3" dir={dir}>
          <div className={`d-flex align-items-center gap-2 mb-2 ${align}`}>
            <IconifyIcon icon="solar:document-text-bold-duotone" className="text-primary fs-5" />
            <span className="fw-semibold">{t(item.name, lang) || 'Overview'}</span>
          </div>

          <p className={`text-muted small mb-3 ${align}`} style={{ ...clamp(3), whiteSpace: 'pre-line' }}>
            {t(item.desc, lang) || '-'}
          </p>

          {item.includes?.length > 0 ? (
            <div className="d-flex flex-wrap gap-2">
              {item.includes.map((inc, i) => (
                <span key={i} className="badge bg-primary-subtle text-primary fw-normal d-inline-flex align-items-center gap-1 py-2 px-2">
                  <IconifyIcon icon="solar:check-circle-bold-duotone" />
                  {t(inc.label, lang)}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-muted small">No included items</span>
          )}
        </div>

        {/* ---------- AI Strategy Services ---------- */}
        <div dir={dir}>
          <div className={`mb-3 ${align}`}>
            <h6 className="fw-bold mb-1">
              {t(item.strategyTitle, lang)} <span className="text-primary">{t(item.highlightText, lang)}</span>
            </h6>
            <p className="text-muted small mb-0" style={clamp(2)}>
              {t(item.strategySubTitle, lang)}
            </p>
          </div>

          {item.strategies?.length > 0 ? (
            <div className="d-grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))' }}>
              {item.strategies.map((s, i) => (
                <StrategyTile key={i} index={i} name={s.name} img={s.img} lang={lang} />
              ))}
            </div>
          ) : (
            <span className="text-muted small">No strategy cards</span>
          )}
        </div>

        {/* ---------- Footer ---------- */}
        <div className="mt-auto pt-3 border-top d-flex justify-content-between text-muted small">
          <span>Created: {item.createdAt}</span>
          <span>Updated: {item.updatedAt}</span>
        </div>
      </CardBody>
    </Card>
  )
}

/* ---------------- Page ---------------- */

const AITrasformation = () => {
  const [lang, setLang] = useState<Lang>('en')
  const { data: section, isLoading, isError } = useGetAITrasformationQuery()
  const [deleteTrasformation] = useDeleteTrasformationMutation()

  // SINGLE DELETE
  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this AI Trasformation?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    })

    if (!result.isConfirmed) return

    try {
      await deleteTrasformation(id).unwrap()
      toast.success('AI Trasformation deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>
  if (isError) return <div>Failed to load AI Trasformation</div>

  const items = section?.trasformation ?? []

  return (
    <Row>
      <Col xl={12}>
        {/* Section title (title, highlightText, subTitle) */}
        <SectionForm section={section ?? null} />

        <Card className="border-0 shadow-sm">
          <div className="d-flex card-header justify-content-between align-items-center">
            <CardTitle as="h4">All AI Trasformation List</CardTitle>

            {/* items can only be added once the section exists */}
            {section ? <AddAITrasformation /> : <span className="text-muted small">Create the section title above first</span>}
          </div>

          <CardBody>
            {/* Language tabs */}
            <Nav variant="tabs" activeKey={lang} onSelect={(k) => k && setLang(k as Lang)} className="mb-4">
              {LANG_TABS.map((tab) => (
                <Nav.Item key={tab.key}>
                  <Nav.Link eventKey={tab.key} as="button" type="button">
                    {tab.label}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>

            {items.length ? (
              <Row className="g-4">
                {items.map((item, idx) => (
                  <Col xl={6} key={item._id}>
                    <AICard item={item} index={idx} lang={lang} onDelete={handleDelete} />
                  </Col>
                ))}
              </Row>
            ) : (
              <div className="text-center text-muted py-5">
                <IconifyIcon icon="solar:box-minimalistic-broken" className="fs-1 mb-2" />
                <div>No data found</div>
              </div>
            )}
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

export default AITrasformation
