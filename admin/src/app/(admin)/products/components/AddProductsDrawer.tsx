'use client'

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Offcanvas } from 'react-bootstrap'
import Swal from 'sweetalert2'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { ILocalizedText, IProduct, ISpecifications, MAX_IMAGES, useCreateProductsMutation } from '@/store/productsApi'

// =====================================================
// HELPERS
// =====================================================

const getErrorMessage = (error: unknown, fallback: string): string => {
  const err = error as { data?: { message?: string }; message?: string; error?: string } | undefined

  return err?.data?.message || err?.message || err?.error || fallback
}

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const emptyRow = (): ISpecifications => ({ label: emptyText(), value: emptyText() })

const normalizeText = (value?: Partial<ILocalizedText>): ILocalizedText => ({
  en: value?.en ?? '',
  ar: value?.ar ?? '',
})

const cleanText = (value: ILocalizedText): ILocalizedText => ({ en: value.en.trim(), ar: value.ar.trim() })

const hasText = (value: ILocalizedText) => Boolean(value.en.trim() || value.ar.trim())

/** Sends { en, ar } as key[en] / key[ar] so the server receives a real object, not a JSON string */
const appendLocalized = (formData: FormData, key: string, value: ILocalizedText) => {
  formData.append(`${key}[en]`, value.en.trim())
  formData.append(`${key}[ar]`, value.ar.trim())
}

// =====================================================
// SMALL FORM PIECES
// =====================================================

type Lang = 'en' | 'ar'

// The active language tab is shared with every LocalizedField through context
const LangContext = createContext<Lang>('en')

type LocalizedFieldProps = {
  label: string
  value: ILocalizedText
  onChange: (value: ILocalizedText) => void
  multiline?: boolean
  rows?: number
  required?: boolean
  placeholder?: string
}

/** Shows only the input for the language tab that is currently open */
const LocalizedField = ({ label, value, onChange, multiline, rows = 3, required, placeholder }: LocalizedFieldProps) => {
  const lang = useContext(LangContext)
  const isAr = lang === 'ar'

  const common = {
    className: 'form-control',
    placeholder,
    dir: isAr ? 'rtl' : 'ltr',
    value: value[lang],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [lang]: e.target.value }),
  }

  return (
    <div className="mb-3">
      <label className="form-label">
        {label} <span className="text-muted small">({isAr ? 'Arabic' : 'English'})</span>
        {required && <span className="text-danger"> *</span>}
      </label>

      {multiline ? <textarea {...common} rows={rows} /> : <input {...common} type="text" />}
    </div>
  )
}

type RepeaterProps<T> = {
  title: string
  hint?: string
  addLabel: string
  items: T[]
  onChange: (items: T[]) => void
  createItem: () => T
  children: (item: T, update: (next: T) => void, index: number) => React.ReactNode
}

/** Add / remove list of rows */
function Repeater<T>({ title, hint, addLabel, items, onChange, createItem, children }: RepeaterProps<T>) {
  return (
    <section className="mb-4">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <div>
          <h6 className="mb-0">{title}</h6>
          {hint && <small className="text-muted">{hint}</small>}
        </div>

        <button type="button" className="btn btn-soft-primary btn-sm" onClick={() => onChange([...items, createItem()])}>
          <IconifyIcon icon="solar:add-circle-linear" width={16} className="me-1" />
          {addLabel}
        </button>
      </div>

      {items.length === 0 && <div className="text-muted small border rounded p-3 text-center">Nothing added yet.</div>}

      {items.map((item, index) => (
        <div key={index} className="border rounded p-3 mb-2 position-relative">
          <button
            type="button"
            className="btn btn-soft-danger btn-sm position-absolute top-0 inset-e-0 m-2"
            title="Remove"
            aria-label={`Remove ${title} ${index + 1}`}
            onClick={() => onChange(items.filter((_, i) => i !== index))}>
            <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
          </button>

          <div className="pe-5">{children(item, (next) => onChange(items.map((current, i) => (i === index ? next : current))), index)}</div>
        </div>
      ))}
    </section>
  )
}

const SectionTitle = ({ children }: { children: React.ReactNode }) => <h5 className="border-bottom pb-2 mb-3 mt-4">{children}</h5>

// =====================================================
// FORM
// =====================================================

type ProductFormProps = {
  /** Pass an existing product to edit it */
  initial?: IProduct
  submitLabel: string
  /** Receives the ready-to-send FormData. Throw to show the error in the form. */
  onSubmit: (formData: FormData) => Promise<void>
  onCancel?: () => void
}

const ProductForm = ({ initial, submitLabel, onSubmit, onCancel }: ProductFormProps) => {
  const isEdit = Boolean(initial)

  // Basic
  const [productName, setProductName] = useState<ILocalizedText>(() => normalizeText(initial?.productName))
  const [category, setCategory] = useState<ILocalizedText>(() => normalizeText(initial?.category))
  const [shortDesc, setShortDesc] = useState<ILocalizedText>(() => normalizeText(initial?.shortDesc))
  const [desc, setDesc] = useState<ILocalizedText>(() => normalizeText(initial?.desc))

  // Specifications
  const [specifications, setSpecifications] = useState<ISpecifications[]>(() =>
    (initial?.specifications ?? []).map((row) => ({ label: normalizeText(row.label), value: normalizeText(row.value) })),
  )

  // Images
  const [existingImages, setExistingImages] = useState<string[]>(initial?.images ?? [])
  const [newFiles, setNewFiles] = useState<File[]>([])

  const [lang, setLang] = useState<Lang>('en')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const previews = useMemo(() => newFiles.map((file) => URL.createObjectURL(file)), [newFiles])

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [previews])

  const totalImages = existingImages.length + newFiles.length

  // -----------------------------------------------------
  // handlers
  // -----------------------------------------------------

  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? [])

    // allow picking the same file again later
    event.target.value = ''

    if (picked.length === 0) return

    const remaining = MAX_IMAGES - totalImages

    if (picked.length > remaining) {
      setError(`You can upload up to ${MAX_IMAGES} images. ${remaining > 0 ? `Only the first ${remaining} were added.` : 'Remove an image first.'}`)
    } else {
      setError('')
    }

    setNewFiles((prev) => [...prev, ...picked.slice(0, Math.max(remaining, 0))])
  }

  /** The server needs both languages. Opens the tab that is missing and shows the error. */
  const requireBoth = (label: string, value: ILocalizedText): boolean => {
    if (!value.en.trim()) {
      setLang('en')
      setError(`${label} (English) is required.`)
      return false
    }

    if (!value.ar.trim()) {
      setLang('ar')
      setError(`${label} (Arabic) is required.`)
      return false
    }

    return true
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    if (!requireBoth('Product name', productName)) return
    if (!requireBoth('Category', category)) return
    if (!requireBoth('Short description', shortDesc)) return

    // Description is optional, but if one language is filled the other is required too
    if (hasText(desc) && !requireBoth('Description', desc)) return

    // Specification rows: skip fully empty rows, but every other row must be complete
    const filledRows = specifications.filter((row) => hasText(row.label) || hasText(row.value))

    for (let i = 0; i < filledRows.length; i += 1) {
      const row = filledRows[i]

      if (!requireBoth(`Specification ${i + 1} label`, row.label)) return
      if (!requireBoth(`Specification ${i + 1} value`, row.value)) return
    }

    if (totalImages === 0) return setError('Add at least one product image.')

    const formData = new FormData()

    appendLocalized(formData, 'productName', productName)
    appendLocalized(formData, 'category', category)
    appendLocalized(formData, 'shortDesc', shortDesc)
    if (hasText(desc)) appendLocalized(formData, 'desc', desc)

    formData.append('specifications', JSON.stringify(filledRows.map((row) => ({ label: cleanText(row.label), value: cleanText(row.value) }))))

    // Images: new files are uploaded, removed existing ones are sent as removeImages (the server keeps the rest)
    if (isEdit) {
      const removed = (initial?.images ?? []).filter((url) => !existingImages.includes(url))

      if (removed.length > 0) formData.append('removeImages', JSON.stringify(removed))
    }

    newFiles.forEach((file) => formData.append('images', file))

    setIsSubmitting(true)

    try {
      await onSubmit(formData)
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to save product. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  // -----------------------------------------------------
  // render
  // -----------------------------------------------------

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="product-form-tabs">
        <ul className="nav nav-tabs" role="tablist">
          {(['en', 'ar'] as Lang[]).map((code) => (
            <li className="nav-item" key={code} role="presentation">
              <button
                type="button"
                role="tab"
                aria-selected={lang === code}
                className={`nav-link ${lang === code ? 'active' : ''}`}
                onClick={() => setLang(code)}>
                {code === 'en' ? 'English' : 'العربية'}
              </button>
            </li>
          ))}
        </ul>

        <p className="text-muted small mt-2 mb-0">Switch tabs to fill in each language. Images are shared.</p>
      </div>

      <LangContext.Provider value={lang}>
        {error && (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        )}

        {/* BASIC */}
        <SectionTitle>Basic information</SectionTitle>

        <LocalizedField label="Product name" required value={productName} onChange={setProductName} placeholder="e.g. Basmati Rice" />
        <LocalizedField label="Category" required value={category} onChange={setCategory} placeholder="e.g. Rice" />
        <LocalizedField label="Short description" required multiline rows={2} value={shortDesc} onChange={setShortDesc} />

        {/* IMAGES */}
        <SectionTitle>
          Images{' '}
          <small className="text-muted fw-normal">
            ({totalImages}/{MAX_IMAGES})
          </small>
        </SectionTitle>

        <div className="d-flex flex-wrap gap-2 mb-3">
          {existingImages.map((url, index) => (
            <div key={`${url}-${index}`} className="product-form-thumb">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`Product ${index + 1}`} />

              {index === 0 && <span className="product-form-thumb-main">Main</span>}

              <button type="button" aria-label="Remove image" onClick={() => setExistingImages((prev) => prev.filter((_, i) => i !== index))}>
                &times;
              </button>
            </div>
          ))}

          {previews.map((url, index) => (
            <div key={url} className="product-form-thumb">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`New upload ${index + 1}`} />

              {existingImages.length === 0 && index === 0 && <span className="product-form-thumb-main">Main</span>}

              <button type="button" aria-label="Remove image" onClick={() => setNewFiles((prev) => prev.filter((_, i) => i !== index))}>
                &times;
              </button>
            </div>
          ))}

          {totalImages < MAX_IMAGES && (
            <label className="product-form-thumb product-form-upload" htmlFor="product-images">
              <IconifyIcon icon="solar:gallery-add-bold-duotone" width={26} />
              <span className="small mt-1">Add images</span>

              <input id="product-images" type="file" accept="image/*" multiple hidden onChange={handleFiles} />
            </label>
          )}
        </div>

        {/* DESCRIPTION */}
        <SectionTitle>Description</SectionTitle>

        <LocalizedField
          label="Description (HTML)"
          multiline
          rows={7}
          value={desc}
          onChange={setDesc}
          placeholder="<p>Write the full description…</p>"
        />

        {/* SPECIFICATIONS */}
        <SectionTitle>Specifications</SectionTitle>

        <Repeater<ISpecifications>
          title="Specifications"
          hint="Example: Moisture → 12% max"
          addLabel="Add row"
          items={specifications}
          onChange={setSpecifications}
          createItem={emptyRow}>
          {(item, update) => (
            <>
              <LocalizedField label="Label" value={item.label} onChange={(label) => update({ ...item, label })} />
              <LocalizedField label="Value" value={item.value} onChange={(value) => update({ ...item, value })} />
            </>
          )}
        </Repeater>

        {/* ACTIONS */}
        <div className="product-form-actions d-flex justify-content-end gap-2">
          {onCancel && (
            <button type="button" className="btn btn-light" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </button>
          )}

          <button type="submit" className="btn btn-primary d-flex align-items-center gap-2" disabled={isSubmitting}>
            {isSubmitting && <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />}
            {isSubmitting ? 'Saving...' : submitLabel}
          </button>
        </div>

        <style jsx global>{`
          .product-form-tabs {
            position: sticky;
            top: 0;
            z-index: 6;
            padding: 8px 0 10px;
            background: #fff;
          }

          .product-form-thumb {
            position: relative;
            width: 96px;
            height: 96px;
            overflow: hidden;
            border-radius: 10px;
            border: 1px solid #e5e7eb;
            background: #f8fafc;
          }

          .product-form-thumb img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .product-form-thumb button {
            position: absolute;
            top: 4px;
            right: 4px;
            width: 22px;
            height: 22px;
            padding: 0;
            border: 0;
            border-radius: 50%;
            color: #fff;
            background: rgba(15, 23, 42, 0.7);
            line-height: 1;
          }

          .product-form-thumb-main {
            position: absolute;
            left: 4px;
            bottom: 4px;
            padding: 1px 6px;
            border-radius: 5px;
            color: #fff;
            background: var(--bs-primary);
            font-size: 10px;
            font-weight: 600;
          }

          .product-form-upload {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            border-style: dashed;
            color: var(--bs-primary);
            cursor: pointer;
          }

          .product-form-actions {
            position: sticky;
            bottom: 0;
            z-index: 5;
            padding: 12px 0;
            margin-top: 8px;
            border-top: 1px solid #edf0f4;
            background: #fff;
          }
        `}</style>
      </LangContext.Provider>
    </form>
  )
}

// =====================================================
// ADD PRODUCT DRAWER
// =====================================================

const AddProductsDrawer = () => {
  const [show, setShow] = useState(false)

  const [createProduct] = useCreateProductsMutation()

  const handleSubmit = async (formData: FormData) => {
    // Errors are thrown to ProductForm, which shows them inside the drawer
    await createProduct(formData).unwrap()

    // Close the drawer first so the alert is not hidden behind it
    setShow(false)

    await Swal.fire({
      title: 'Product added',
      text: 'The product was created successfully.',
      icon: 'success',
      timer: 1600,
      showConfirmButton: false,
    })
  }

  return (
    <>
      <button type="button" className="btn btn-primary btn-sm d-flex align-items-center gap-2" onClick={() => setShow(true)}>
        <IconifyIcon icon="solar:add-circle-bold" width={17} />
        Add Product
      </button>

      <Offcanvas show={show} onHide={() => setShow(false)} placement="end" style={{ width: 'min(780px, 100vw)' }}>
        <Offcanvas.Header closeButton className="border-bottom">
          <Offcanvas.Title as="h5">Add Product</Offcanvas.Title>
        </Offcanvas.Header>

        <Offcanvas.Body className="pt-0">
          <ProductForm submitLabel="Add product" onSubmit={handleSubmit} onCancel={() => setShow(false)} />
        </Offcanvas.Body>
      </Offcanvas>
    </>
  )
}

export default AddProductsDrawer
