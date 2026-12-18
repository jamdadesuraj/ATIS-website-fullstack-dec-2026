'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardBody } from 'react-bootstrap'
import Swal from 'sweetalert2'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { ILocalizedText, IProduct, ISpecifications, MAX_IMAGES, useGetProductsByIdQuery, useUpdateProductsMutation } from '@/store/productsApi'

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

const MAX_FILE_MB = 10 // Cloudinary free plan image limit
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024
const MAX_DIMENSION = 2000 // px, longest side after resize

/** Saved image URL -> URL the browser can load (handles relative /uploads/... paths from the API) */
const resolveImageUrl = (url: string): string => {
  if (/^(https?:|blob:|data:|\/\/)/i.test(url)) return url

  try {
    const origin = new URL(process.env.NEXT_PUBLIC_API_URL ?? '', window.location.origin).origin
    return `${origin}${url.startsWith('/') ? '' : '/'}${url}`
  } catch {
    return url
  }
}

/** Resizes + compresses big photos in the browser so uploads stay under the size limit. Falls back to the original file. */
const optimizeImage = async (file: File): Promise<File> => {
  // gif/svg would lose animation / vectors, small files do not need it
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 1.5 * 1024 * 1024) return file

  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))

    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82))

    if (!blob || blob.size >= file.size) return file

    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp', lastModified: Date.now() })
  } catch {
    return file
  }
}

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
        {required && !isAr && <span className="text-danger"> *</span>}
      </label>

      {multiline ? <textarea {...common} rows={rows} /> : <input {...common} type="text" />}
    </div>
  )
}

const SectionTitle = ({ children }: { children: React.ReactNode }) => <h5 className="border-bottom pb-2 mb-3 mt-4">{children}</h5>

// =====================================================
// FORM
// =====================================================

type ProductFormProps = {
  initial: IProduct
  submitLabel: string
  /** Receives the ready-to-send FormData. Throw to show the error in the form. */
  onSubmit: (formData: FormData) => Promise<void>
  onCancel?: () => void
}

const ProductForm = ({ initial, submitLabel, onSubmit, onCancel }: ProductFormProps) => {
  const [productName, setProductName] = useState<ILocalizedText>(() => normalizeText(initial.productName))
  const [category, setCategory] = useState<ILocalizedText>(() => normalizeText(initial.category))
  const [shortDesc, setShortDesc] = useState<ILocalizedText>(() => normalizeText(initial.shortDesc))
  const [desc, setDesc] = useState<ILocalizedText>(() => normalizeText(initial.desc))

  const [specifications, setSpecifications] = useState<ISpecifications[]>(() =>
    (initial.specifications ?? []).map((row) => ({ label: normalizeText(row.label), value: normalizeText(row.value) })),
  )

  const [existingImages, setExistingImages] = useState<string[]>(initial.images ?? [])
  const [newFiles, setNewFiles] = useState<File[]>([])

  const [lang, setLang] = useState<Lang>('en')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [isProcessing, setIsProcessing] = useState(false)
  const [previews, setPreviews] = useState<string[]>([])

  // create + revoke blob URLs inside the effect (safe with React StrictMode)
  useEffect(() => {
    const urls = newFiles.map((file) => URL.createObjectURL(file))
    setPreviews(urls)

    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [newFiles])

  const totalImages = existingImages.length + newFiles.length

  // -----------------------------------------------------
  // handlers
  // -----------------------------------------------------

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? [])

    // allow picking the same file again later
    event.target.value = ''

    if (picked.length === 0) return

    const messages: string[] = []

    const images = picked.filter((file) => file.type.startsWith('image/'))
    if (images.length < picked.length) messages.push('Only image files are allowed.')

    const remaining = Math.max(MAX_IMAGES - totalImages, 0)
    if (images.length > remaining) {
      messages.push(
        `You can upload up to ${MAX_IMAGES} images. ${remaining > 0 ? `Only the first ${remaining} were added.` : 'Remove an image first.'}`,
      )
    }

    setError('')
    setIsProcessing(true)

    try {
      const processed = await Promise.all(images.slice(0, remaining).map(optimizeImage))

      const accepted = processed.filter((file) => file.size <= MAX_FILE_BYTES)
      const rejected = processed.filter((file) => file.size > MAX_FILE_BYTES)

      if (rejected.length > 0) {
        messages.push(`${rejected.map((f) => f.name).join(', ')} is larger than ${MAX_FILE_MB} MB even after compression.`)
      }

      setNewFiles((prev) => [...prev, ...accepted])
    } finally {
      setIsProcessing(false)
    }

    if (messages.length > 0) setError(messages.join(' '))
  }

  const updateSpec = (index: number, next: ISpecifications) => setSpecifications((prev) => prev.map((row, i) => (i === index ? next : row)))

  const removeSpec = (index: number) => setSpecifications((prev) => prev.filter((_, i) => i !== index))

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    if (!productName.en.trim()) {
      setLang('en')
      return setError('Product name (English) is required.')
    }
    if (!category.en.trim()) {
      setLang('en')
      return setError('Category (English) is required.')
    }
    if (totalImages === 0) return setError('Add at least one product image.')

    const formData = new FormData()

    appendLocalized(formData, 'productName', productName)
    appendLocalized(formData, 'category', category)
    appendLocalized(formData, 'shortDesc', shortDesc)
    appendLocalized(formData, 'desc', desc)

    formData.append(
      'specifications',
      JSON.stringify(
        specifications
          .filter((row) => hasText(row.label) || hasText(row.value))
          .map((row) => ({ label: cleanText(row.label), value: cleanText(row.value) })),
      ),
    )

    // Images: the backend wants the URLs to DELETE (removeImages) + the new files (images).
    // Everything not listed in removeImages is kept automatically.
    const removeImages = (initial.images ?? []).filter((url) => !existingImages.includes(url))
    formData.append('removeImages', JSON.stringify(removeImages))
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
        <LocalizedField label="Short description" multiline rows={2} value={shortDesc} onChange={setShortDesc} />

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
              <img
                src={resolveImageUrl(url)}
                alt={`Product ${index + 1}`}
                onError={(e) => {
                  e.currentTarget.style.opacity = '0.25'
                  e.currentTarget.title = 'Image could not be loaded'
                }}
              />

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
              <span className="small mt-1">{isProcessing ? 'Optimizing…' : 'Add images'}</span>

              <input id="product-images" type="file" accept="image/*" multiple hidden disabled={isProcessing} onChange={handleFiles} />
            </label>
          )}
        </div>

        {/* SPECIFICATIONS */}
        <SectionTitle>Specifications</SectionTitle>

        <section className="mb-4">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <small className="text-muted">Example: Moisture → 12% max</small>

            <button type="button" className="btn btn-soft-primary btn-sm" onClick={() => setSpecifications((prev) => [...prev, emptyRow()])}>
              <IconifyIcon icon="solar:add-circle-linear" width={16} className="me-1" />
              Add row
            </button>
          </div>

          {specifications.length === 0 && <div className="text-muted small border rounded p-3 text-center">Nothing added yet.</div>}

          {specifications.map((row, index) => (
            <div key={index} className="border rounded p-3 mb-2 position-relative">
              <button
                type="button"
                className="btn btn-soft-danger btn-sm position-absolute top-0 inset-e-0 m-2"
                title="Remove"
                aria-label={`Remove specification ${index + 1}`}
                onClick={() => removeSpec(index)}>
                <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
              </button>

              <div className="pe-5">
                <LocalizedField label="Label" value={row.label} onChange={(label) => updateSpec(index, { ...row, label })} />
                <LocalizedField label="Value" value={row.value} onChange={(value) => updateSpec(index, { ...row, value })} />
              </div>
            </div>
          ))}
        </section>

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

        {/* ACTIONS */}
        <div className="product-form-actions d-flex justify-content-end gap-2">
          {onCancel && (
            <button type="button" className="btn btn-light" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </button>
          )}

          <button type="submit" className="btn btn-primary d-flex align-items-center gap-2" disabled={isSubmitting || isProcessing}>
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
// EDIT PRODUCT PAGE
// =====================================================

const ProductsEdit = () => {
  const params = useParams<{ id: string }>()
  const router = useRouter()

  const productId = typeof params?.id === 'string' ? params.id : ''

  const {
    data: product,
    isLoading,
    isError,
    error,
  } = useGetProductsByIdQuery(productId, {
    skip: !productId,
  })

  const [updateProduct] = useUpdateProductsMutation()

  const handleSubmit = async (formData: FormData) => {
    // Errors are thrown to ProductForm, which shows them above the form
    await updateProduct({ id: productId, data: formData }).unwrap()

    await Swal.fire({
      title: 'Product updated',
      text: 'Your changes were saved.',
      icon: 'success',
      timer: 1600,
      showConfirmButton: false,
    })

    router.push('/products')
  }

  if (!productId) {
    return <div className="alert alert-danger">Product id is missing.</div>
  }

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />

        <div className="text-muted mt-2">Loading product...</div>
      </div>
    )
  }

  if (isError) {
    return <div className="alert alert-danger">{getErrorMessage(error, 'Unable to load product.')}</div>
  }

  if (!product || product.isDeleted) {
    return <div className="alert alert-warning">Product not found.</div>
  }

  return (
    <>
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <h4 className="mb-1 fw-bold">Edit Product</h4>

          <p className="text-muted mb-0">{(product.productName?.en || product.productName?.ar || '').trim()}</p>
        </div>

        <Link href="/products" className="btn btn-light d-flex align-items-center gap-2">
          <IconifyIcon icon="solar:arrow-left-linear" width={18} />
          Back
        </Link>
      </div>

      <Card className="border-0 shadow-sm">
        <CardBody>
          {/* key resets the form state if a different product is opened */}
          <ProductForm
            key={product._id}
            initial={product}
            submitLabel="Save changes"
            onSubmit={handleSubmit}
            onCancel={() => router.push('/products')}
          />
        </CardBody>
      </Card>
    </>
  )
}

export default ProductsEdit
