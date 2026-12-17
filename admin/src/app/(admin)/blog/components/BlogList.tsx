'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'
import {
  useAddBlogPostMutation,
  useCreateBlogsMutation,
  useDeleteBlogPostMutation,
  useDeleteBlogsMutation,
  useGetBlogsQuery,
  useUpdateBlogPostMutation,
  useUpdateBlogsMutation,
} from '@/store/blogsApi'
import type { BlogStatus, IBlogPost, ILocalizedText } from '@/store/blogsApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'title' | 'highlightText' | 'subTitle'
type BlogKey = 'category' | 'title' | 'shortDesc' | 'desc' | 'readTime' | 'author' | 'blockquote'

type FieldConfig<K extends string> = { name: K; label: string; area?: boolean; rows?: number; min: number; placeholder?: string }

type FormState = Record<TextKey, ILocalizedText>
type BlogForm = Record<BlogKey, ILocalizedText> & { status: BlogStatus }

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const FIELDS: FieldConfig<TextKey>[] = [
  { name: 'title', label: 'Title', min: 2 },
  { name: 'highlightText', label: 'Highlight Text (coloured words)', min: 1 },
  { name: 'subTitle', label: 'Sub-Title', area: true, rows: 3, min: 2 },
]

const BLOG_FIELDS: FieldConfig<BlogKey>[] = [
  { name: 'title', label: 'Blog Title', min: 2 },
  { name: 'category', label: 'Category', min: 2, placeholder: 'e.g. Technology' },
  { name: 'author', label: 'Author', min: 2 },
  { name: 'readTime', label: 'Read Time', min: 1, placeholder: 'e.g. 5 min read' },
  { name: 'shortDesc', label: 'Short Description', area: true, rows: 3, min: 2 },
  { name: 'desc', label: 'Description', area: true, rows: 8, min: 2 },
  { name: 'blockquote', label: 'Blockquote', area: true, rows: 3, min: 2 },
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

const emptyBlog = (): BlogForm => ({
  category: emptyText(),
  title: emptyText(),
  shortDesc: emptyText(),
  desc: emptyText(),
  readTime: emptyText(),
  author: emptyText(),
  blockquote: emptyText(),
  status: 'active',
})

const isLangIncomplete = (form: FormState, lang: Lang) => FIELDS.some((f) => form[f.name][lang].trim().length < f.min)
const isBlogLangIncomplete = (blog: BlogForm, lang: Lang) => BLOG_FIELDS.some((f) => blog[f.name][lang].trim().length < f.min)

// ============================================
// IMAGE INPUT (preview of saved image or newly picked file)
// ============================================

const ImageInput = ({ label, existingUrl, onFile }: { label: string; existingUrl?: string; onFile: (file: File | null) => void }) => {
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
        <div className="border rounded p-2 bg-light mt-2" style={{ maxWidth: 320 }}>
          {/* plain <img>: works with blob: URLs and any Cloudinary domain */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt={label} style={{ width: '100%', height: 180, objectFit: 'cover' }} />
        </div>
      )}
    </div>
  )
}

// ============================================
// PAGE
// ============================================

const Blogs = () => {
  const { data: list, isLoading } = useGetBlogsQuery()
  const [createBlogs, { isLoading: creating }] = useCreateBlogsMutation()
  const [updateBlogs, { isLoading: updating }] = useUpdateBlogsMutation()
  const [deleteBlogs, { isLoading: deletingSection }] = useDeleteBlogsMutation()
  const [addBlogPost, { isLoading: adding }] = useAddBlogPostMutation()
  const [updateBlogPost, { isLoading: savingBlog }] = useUpdateBlogPostMutation()
  const [deleteBlogPost] = useDeleteBlogPostMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)

  // blog post form (add / edit)
  const [editing, setEditing] = useState<IBlogPost | null>(null)
  const [blog, setBlog] = useState<BlogForm>(emptyBlog)
  const [blogLang, setBlogLang] = useState<Lang>('en')
  const [blogSubmitted, setBlogSubmitted] = useState(false)
  const [imgFile, setImgFile] = useState<File | null>(null)
  const [blogFormKey, setBlogFormKey] = useState(0) // remounts the image input after each save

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

  const setText = (name: TextKey, lang: Lang, value: string) => {
    setForm((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))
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
        await updateBlogs({ id: item._id, data }).unwrap()
        toast.success('Blog section updated successfully')
      } else {
        await createBlogs(data).unwrap()
        toast.success('Blog section created successfully')
      }

      setSubmitted(false)
      // list refetches automatically (tags) and the effect above re-syncs the form
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteSection = async () => {
    if (!item || !(await confirmDelete('The whole Blog section and all its blog images will be deleted permanently.'))) return
    try {
      await deleteBlogs(item._id).unwrap()
      setForm(emptyForm())
      resetBlogForm()
      toast.success('Blog section deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ============================================
  // BLOG POST HANDLERS
  // ============================================

  const resetBlogForm = () => {
    setEditing(null)
    setBlog(emptyBlog())
    setImgFile(null)
    setBlogSubmitted(false)
    setBlogLang('en')
    setBlogFormKey((k) => k + 1)
  }

  const startEdit = (b: IBlogPost) => {
    setEditing(b)
    setBlog({
      category: toText(b.category),
      title: toText(b.title),
      shortDesc: toText(b.shortDesc),
      desc: toText(b.desc),
      readTime: toText(b.readTime),
      author: toText(b.author),
      blockquote: toText(b.blockquote),
      status: b.status ?? 'active',
    })
    setImgFile(null)
    setBlogSubmitted(false)
    setBlogFormKey((k) => k + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const setBlogText = (name: BlogKey, lang: Lang, value: string) => setBlog((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))

  const handleSaveBlog = async () => {
    if (!item) return
    setBlogSubmitted(true)

    const badLang = LANGS.find(({ lang }) => isBlogLangIncomplete(blog, lang))
    if (badLang) {
      setBlogLang(badLang.lang)
      toast.error(`Please complete all required fields in the ${badLang.label} tab`)
      return
    }
    if (!editing && !imgFile) {
      toast.error('Please choose an image')
      return
    }

    try {
      const data = new FormData()
      BLOG_FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, blog[name].en.trim())
        data.append(`${name}[ar]`, blog[name].ar.trim())
      })
      data.append('status', blog.status)
      if (imgFile) data.append('img', imgFile)

      if (editing) {
        await updateBlogPost({ id: item._id, blogId: editing._id, data }).unwrap()
        toast.success('Blog updated successfully')
      } else {
        await addBlogPost({ id: item._id, data }).unwrap()
        toast.success('Blog added successfully')
      }

      resetBlogForm()
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleToggleStatus = async (b: IBlogPost) => {
    if (!item) return
    const data = new FormData()
    data.append('status', b.status === 'active' ? 'inactive' : 'active')
    try {
      await updateBlogPost({ id: item._id, blogId: b._id, data }).unwrap()
      toast.success('Status updated')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDeleteBlog = async (b: IBlogPost) => {
    if (!item || !(await confirmDelete('This blog and its image will be deleted permanently.'))) return
    try {
      await deleteBlogPost({ id: item._id, blogId: b._id }).unwrap()
      if (editing?._id === b._id) resetBlogForm()
      toast.success('Blog deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ============================================
  // RENDER
  // ============================================

  if (isLoading) return <div>Loading...</div>

  const busy = creating || updating

  const renderField = <K extends string>(
    { name, label, area, rows, placeholder }: FieldConfig<K>,
    lang: Lang,
    langLabel: string,
    value: string,
    onChange: (v: string) => void,
    full = false,
  ) => {
    const common = {
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      className: 'form-control',
      placeholder: lang === 'en' ? placeholder : undefined,
      value,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    }

    return (
      <Col md={area || full ? 12 : 6} key={name}>
        <div className="mb-3">
          <label className="form-label">
            {label} ({langLabel})*
          </label>
          {area ? <textarea rows={rows ?? 3} {...common} /> : <input type="text" {...common} />}
        </div>
      </Col>
    )
  }

  return (
    <>
      {/* ============ SECTION TEXT ============ */}
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader className="d-flex justify-content-between align-items-center">
            <CardTitle as="h4">Blogs</CardTitle>
            {item && (
              <button type="button" className="btn btn-sm btn-soft-danger" onClick={handleDeleteSection} disabled={deletingSection}>
                {deletingSection ? 'Deleting...' : 'Delete section'}
              </button>
            )}
          </CardHeader>

          <CardBody>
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
                    <Row>{FIELDS.map((f) => renderField(f, lang, label, form[f.name][lang], (v) => setText(f.name, lang, v)))}</Row>
                  </Tab.Pane>
                ))}
              </Tab.Content>
            </Tab.Container>

            <button type="submit" className="btn btn-primary w-100 mt-2" disabled={busy}>
              {busy ? 'Please wait...' : item?._id ? 'Update' : 'Create'}
            </button>
          </CardBody>
        </Card>
      </form>

      {/* ============ BLOG POSTS (after the section is created) ============ */}
      {item ? (
        <Card className="mt-3">
          <CardHeader>
            <CardTitle as="h4">Blog Posts</CardTitle>
          </CardHeader>

          <CardBody>
            {/* ADD / EDIT FORM */}
            <div className="border rounded p-3 mb-4" key={blogFormKey}>
              <h5 className="mb-3">{editing ? 'Edit Blog' : 'Add Blog'}</h5>

              <ImageInput label="Blog Image*" existingUrl={editing?.img} onFile={setImgFile} />

              <Tab.Container activeKey={blogLang} onSelect={(k) => k && setBlogLang(k as Lang)}>
                <Nav variant="tabs" className="mb-3">
                  {LANGS.map(({ lang, label }) => (
                    <Nav.Item key={lang}>
                      <Nav.Link eventKey={lang} className="d-flex align-items-center gap-2">
                        {label}
                        {blogSubmitted && isBlogLangIncomplete(blog, lang) && <span className="badge bg-danger">!</span>}
                      </Nav.Link>
                    </Nav.Item>
                  ))}
                </Nav>

                <Tab.Content>
                  {LANGS.map(({ lang, label }) => (
                    <Tab.Pane eventKey={lang} key={lang}>
                      <Row>{BLOG_FIELDS.map((f) => renderField(f, lang, label, blog[f.name][lang], (v) => setBlogText(f.name, lang, v)))}</Row>
                    </Tab.Pane>
                  ))}
                </Tab.Content>
              </Tab.Container>

              <div className="mb-3" style={{ maxWidth: 240 }}>
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={blog.status}
                  onChange={(e) => setBlog((prev) => ({ ...prev, status: e.target.value as BlogStatus }))}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="d-flex gap-2">
                <button type="button" className="btn btn-primary" onClick={handleSaveBlog} disabled={adding || savingBlog}>
                  {adding || savingBlog ? 'Please wait...' : editing ? 'Update Blog' : 'Add Blog'}
                </button>
                {editing && (
                  <button type="button" className="btn btn-outline-secondary" onClick={resetBlogForm}>
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {/* SAVED BLOGS */}
            <h5 className="mb-3">Saved Blogs</h5>
            {item.blogList?.length ? (
              <Row>
                {item.blogList.map((b) => (
                  <Col xl={4} md={6} key={b._id} className="mb-3">
                    <div className={`border rounded p-2 h-100 ${editing?._id === b._id ? 'border-primary' : ''}`}>
                      <div className="bg-light rounded d-flex align-items-center justify-content-center mb-2 overflow-hidden" style={{ height: 160 }}>
                        {b.img ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={b.img} alt={b.title?.en} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <span className="text-muted small">No image</span>
                        )}
                      </div>

                      <div className="mb-2">
                        <span className="badge bg-primary-subtle text-primary mb-1">{b.category?.en}</span>
                        <div className="fw-semibold">{b.title?.en}</div>
                        <div className="text-muted small">
                          {b.author?.en} · {b.readTime?.en}
                        </div>
                        <div className="text-muted small" dir="rtl">
                          {b.title?.ar}
                        </div>
                      </div>

                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className={`badge ${b.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>{b.status}</span>
                        <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleToggleStatus(b)}>
                          {b.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>

                      <div className="d-flex justify-content-between align-items-center">
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => startEdit(b)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => handleDeleteBlog(b)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            ) : (
              <p className="text-muted">No blogs added yet.</p>
            )}
          </CardBody>
        </Card>
      ) : (
        <p className="text-muted mt-3">Create the section first, then you can add blogs.</p>
      )}
    </>
  )
}

export default Blogs
