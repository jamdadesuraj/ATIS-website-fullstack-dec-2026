'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import { useCreateIntroVideoMutation, useDeleteIntroVideoMutation, useGetIntroVideoQuery, useUpdateIntroVideoMutation } from '@/store/introVideoApi'
import type { ILocalizedText } from '@/store/introVideoApi'

type Lang = 'en' | 'ar'

// one title (English + Arabic)
type TitleForm = { title: ILocalizedText }

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const MIN_LENGTH = 2
const MAX_TITLES = 10

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (t?: ILocalizedText): ILocalizedText => ({ en: t?.en ?? '', ar: t?.ar ?? '' })

const tooShort = (v: string) => v.trim().length < MIN_LENGTH

const isLangIncomplete = (titles: TitleForm[], lang: Lang) => titles.length === 0 || titles.some((t) => tooShort(t.title[lang]))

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

// ============================================
// VIDEO INPUT (preview of saved video or newly picked file)
// ============================================

const VideoInput = ({ label, existingUrl, onFile }: { label: string; existingUrl?: string; onFile: (file: File | null) => void }) => {
  const [preview, setPreview] = useState(existingUrl || '')

  useEffect(() => {
    return () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('video/')) {
      toast.error('Please select a valid video file')
      e.target.value = ''
      return
    }

    onFile(file)
    setPreview(URL.createObjectURL(file))
  }

  return (
    <div className="mb-4">
      <label className="form-label">{label}</label>
      <input type="file" accept="video/*" className="form-control" onChange={handleFile} />
      {preview && (
        <div className="border rounded p-2 bg-light mt-2" style={{ maxWidth: 480 }}>
          <video key={preview} src={preview} controls muted style={{ width: '100%', maxHeight: 260, borderRadius: 6 }} />
        </div>
      )}
    </div>
  )
}

// ============================================
// PAGE
// ============================================

const IntroVideo = () => {
  const { data: list, isLoading } = useGetIntroVideoQuery()
  const [createIntroVideo, { isLoading: creating }] = useCreateIntroVideoMutation()
  const [updateIntroVideo, { isLoading: updating }] = useUpdateIntroVideoMutation()
  const [deleteIntroVideo, { isLoading: deleting }] = useDeleteIntroVideoMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [titles, setTitles] = useState<TitleForm[]>([{ title: emptyText() }])
  const [videoFile, setVideoFile] = useState<File | null>(null)

  // ============================================
  // LOAD EXISTING DATA
  // ============================================

  useEffect(() => {
    if (!item) return

    setTitles(item.text?.length ? item.text.map((t) => ({ title: toText(t.title) })) : [{ title: emptyText() }])
    setVideoFile(null)
  }, [item])

  // ============================================
  // HANDLERS
  // ============================================

  const addTitle = () => {
    if (titles.length >= MAX_TITLES) {
      toast.error(`Maximum ${MAX_TITLES} titles allowed`)
      return
    }
    setTitles((prev) => [...prev, { title: emptyText() }])
  }

  const removeTitle = (i: number) => setTitles((prev) => prev.filter((_, idx) => idx !== i))

  const setTitleText = (i: number, lang: Lang, value: string) =>
    setTitles((prev) => prev.map((t, idx) => (idx === i ? { title: { ...t.title, [lang]: value } } : t)))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)

    if (titles.length === 0) {
      toast.error('Please add at least one title')
      return
    }

    // manual validation (native `required` can't focus inputs inside a hidden tab)
    const badLang = LANGS.find(({ lang }) => isLangIncomplete(titles, lang))
    if (badLang) {
      setActiveLang(badLang.lang)
      toast.error(`Please complete all titles in the ${badLang.label} tab (min ${MIN_LENGTH} characters)`)
      return
    }

    try {
      const data = new FormData()

      data.append('text', JSON.stringify(titles.map((t) => ({ title: { en: t.title.en.trim(), ar: t.title.ar.trim() } }))))
      if (videoFile) data.append('bgVideo', videoFile)

      if (item) {
        await updateIntroVideo({ id: item._id, data }).unwrap()
        toast.success('Intro video updated successfully')
      } else {
        await createIntroVideo(data).unwrap()
        toast.success('Intro video created successfully')
      }

      setSubmitted(false)
      // list refetches automatically (tags) and the effect above re-syncs the form
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDelete = async () => {
    if (!item || !(await confirmDelete('The intro video and all its titles will be deleted permanently.'))) return
    try {
      await deleteIntroVideo(item._id).unwrap()
      setTitles([{ title: emptyText() }])
      setVideoFile(null)
      setSubmitted(false)
      toast.success('Intro video deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ============================================
  // RENDER
  // ============================================

  if (isLoading) return <div>Loading...</div>

  const busy = creating || updating

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader className="d-flex justify-content-between align-items-center">
          <CardTitle as="h4">Intro Video</CardTitle>
          {item && (
            <button type="button" className="btn btn-sm btn-soft-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          )}
        </CardHeader>

        <CardBody>
          {/* BACKGROUND VIDEO (shared by both languages); key remounts it after each save */}
          <Row key={`${item?._id}-${item?.updatedAt}`}>
            <Col md={12}>
              <VideoInput label="Background Video" existingUrl={item?.bgVideo} onFile={setVideoFile} />
            </Col>
          </Row>

          {/* LANGUAGE TABS */}
          <Tab.Container activeKey={activeLang} onSelect={(k) => k && setActiveLang(k as Lang)}>
            <Nav variant="tabs" className="mb-3">
              {LANGS.map(({ lang, label }) => (
                <Nav.Item key={lang}>
                  <Nav.Link eventKey={lang} className="d-flex align-items-center gap-2">
                    {label}
                    {submitted && isLangIncomplete(titles, lang) && <span className="badge bg-danger">!</span>}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>

            <Tab.Content>
              {LANGS.map(({ lang, label }) => (
                <Tab.Pane eventKey={lang} key={lang}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h5 className="mb-0">Titles</h5>
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={addTitle}>
                      + Add title
                    </button>
                  </div>

                  {titles.length === 0 && <p className="text-muted">No titles added yet.</p>}

                  {titles.map((t, i) => (
                    <div key={i} className="d-flex gap-2 align-items-start mb-2">
                      <div className="flex-grow-1">
                        <input
                          type="text"
                          dir={lang === 'ar' ? 'rtl' : 'ltr'}
                          className="form-control"
                          placeholder={`Title ${i + 1} (${label})*`}
                          value={t.title[lang]}
                          onChange={(e) => setTitleText(i, lang, e.target.value)}
                        />
                      </div>
                      <button type="button" className="btn btn-soft-danger" onClick={() => removeTitle(i)}>
                        Remove
                      </button>
                    </div>
                  ))}
                </Tab.Pane>
              ))}
            </Tab.Content>
          </Tab.Container>

          <button type="submit" className="btn btn-primary w-100 mt-3" disabled={busy}>
            {busy ? 'Please wait...' : item?._id ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default IntroVideo
