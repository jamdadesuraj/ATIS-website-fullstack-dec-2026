'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Accordion, Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import {
  SEO_SECTIONS,
  useCreateSeoPagesMutation,
  useDeleteSeoPagesMutation,
  useGetSeoPagesQuery,
  useUpdateSeoPagesMutation,
} from '@/store/seoPagesApi'
import type { ILocalizedText, SeoField } from '@/store/seoPagesApi'

type Lang = 'en' | 'ar'
type TextState = Record<string, ILocalizedText>

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const TEXT_FIELDS = SEO_SECTIONS.flatMap((s): SeoField[] => [`${s}Title`, `${s}SubTitle`])

// "portfolioDetails" -> "Portfolio Details"
const sectionLabel = (name: string) =>
  name
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .replace('Ai Trasformation', 'AI Transformation')

const ImageInput = ({ label, url, file, onFile }: { label: string; url?: string; file?: File; onFile: (file: File) => void }) => {
  const blobUrl = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file])

  useEffect(() => {
    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl)
    }
  }, [blobUrl])

  const preview = blobUrl || url

  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input
        type="file"
        accept="image/*"
        className="form-control"
        onChange={(e) => {
          const selected = e.target.files?.[0]
          if (!selected) return

          if (!selected.type.startsWith('image/')) {
            toast.error('Please select a valid image file')
            e.target.value = ''
            return
          }
          onFile(selected)
        }}
      />
      {preview && (
        <div className="border rounded p-2 bg-light mt-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt={label} style={{ width: '100%', height: 120, objectFit: 'contain' }} />
        </div>
      )}
    </div>
  )
}

const SEO = () => {
  const { data: list, isLoading, isError } = useGetSeoPagesQuery()
  const [createSeoPages, { isLoading: creating }] = useCreateSeoPagesMutation()
  const [updateSeoPages, { isLoading: updating }] = useUpdateSeoPagesMutation()
  const [deleteSeoPages, { isLoading: deleting }] = useDeleteSeoPagesMutation()

  // single record
  const item = list?.[0]

  const [text, setText] = useState<TextState>({})
  const [files, setFiles] = useState<Record<string, File>>({})
  const [formKey, setFormKey] = useState(0) // clears the file inputs

  const busy = creating || updating

  useEffect(() => {
    setText(Object.fromEntries(TEXT_FIELDS.map((f) => [f, { en: item?.[f]?.en ?? '', ar: item?.[f]?.ar ?? '' }])))
  }, [item])

  const clearFiles = () => {
    setFiles({})
    setFormKey((k) => k + 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const data = new FormData()
    TEXT_FIELDS.forEach((f) => {
      data.append(`${f}[en]`, text[f]?.en.trim() ?? '')
      data.append(`${f}[ar]`, text[f]?.ar.trim() ?? '')
    })
    Object.entries(files).forEach(([name, file]) => data.append(name, file))

    try {
      if (item) {
        await updateSeoPages({ id: item._id, data }).unwrap()
        toast.success('SEO pages updated successfully')
      } else {
        await createSeoPages(data).unwrap()
        toast.success('SEO pages created successfully')
      }
      clearFiles()
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  const handleDelete = async () => {
    if (!item) return

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'All SEO page titles and images will be deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    })
    if (!result.isConfirmed) return

    try {
      await deleteSeoPages(item._id).unwrap()
      clearFiles()
      toast.success('SEO pages deleted successfully')
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>
  // don't show an empty form if loading failed
  if (isError) return <div className="text-danger">Could not load SEO pages. Please refresh.</div>

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader className="d-flex justify-content-between align-items-center">
          <CardTitle as="h4">SEO Pages</CardTitle>
          {item && (
            <button type="button" className="btn btn-sm btn-soft-danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete all'}
            </button>
          )}
        </CardHeader>

        <CardBody>
          <Accordion defaultActiveKey="about" key={formKey}>
            {SEO_SECTIONS.map((section) => (
              <Accordion.Item eventKey={section} key={section}>
                <Accordion.Header>{sectionLabel(section)}</Accordion.Header>
                <Accordion.Body>
                  <Row>
                    {LANGS.map(({ lang, label }) => {
                      const imageName = `${section}BgImage[${lang}]`

                      return (
                        <Col md={6} key={lang}>
                          {(['Title', 'SubTitle'] as const).map((part) => {
                            const field: SeoField = `${section}${part}`

                            return (
                              <div className="mb-3" key={part}>
                                <label className="form-label">
                                  {part === 'Title' ? 'Title' : 'Sub-Title'} ({label})
                                </label>
                                <input
                                  type="text"
                                  className="form-control"
                                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                                  value={text[field]?.[lang] ?? ''}
                                  onChange={(e) => {
                                    const { value } = e.target
                                    setText((prev) => ({ ...prev, [field]: { ...prev[field], [lang]: value } }))
                                  }}
                                />
                              </div>
                            )
                          })}

                          <ImageInput
                            label={`Background Image (${label})`}
                            url={item?.[`${section}BgImage`]?.[lang]}
                            file={files[imageName]}
                            onFile={(file) => setFiles((prev) => ({ ...prev, [imageName]: file }))}
                          />
                        </Col>
                      )
                    })}
                  </Row>
                </Accordion.Body>
              </Accordion.Item>
            ))}
          </Accordion>

          <button type="submit" className="btn btn-primary w-100 mt-3" disabled={busy}>
            {busy ? 'Please wait...' : item ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default SEO
