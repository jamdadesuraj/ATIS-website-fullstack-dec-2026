'use client'

import React, { useMemo, useState } from 'react'

import Image from 'next/image'
import Link from 'next/link'

import { Card, CardBody, CardFooter, CardTitle, Col, Row } from 'react-bootstrap'

import Swal from 'sweetalert2'

import IconifyIcon from '@/components/wrappers/IconifyIcon'

import AddProductsDrawer from './AddProductsDrawer'

import {
  ILocalizedText,
  IProduct,
  IProductSection,
  useDeleteProductsMutation,
  useGetProductsQuery,
  useUpdateHeadingMutation,
} from '@/store/productsApi'

// =====================================================
// HELPERS
// =====================================================

/** Returns only the English text. */
const getText = (value?: ILocalizedText | null): string => value?.en?.trim() || ''

const getErrorMessage = (error: unknown, fallback: string): string => {
  const err = error as { data?: { message?: string }; message?: string; error?: string } | undefined

  return err?.data?.message || err?.message || err?.error || fallback
}

const PRODUCTS_PER_PAGE = 9
const MAX_SPEC_PREVIEW = 4

// =====================================================
// HEADING FORM
// =====================================================

type Lang = 'en' | 'ar'
type FieldKey = 'title' | 'highlightText' | 'subTitle'
type HeadingForm = Record<FieldKey, Record<Lang, string>>

const FIELDS: { key: FieldKey; label: string; multiline?: boolean }[] = [
  { key: 'title', label: 'Title' },
  { key: 'highlightText', label: 'Highlight Text (coloured words)' },
  { key: 'subTitle', label: 'Sub-Title', multiline: true },
]

const LANGS: { key: Lang; label: string }[] = [
  { key: 'en', label: 'English' },
  { key: 'ar', label: 'Arabic' },
]

const toForm = (section?: IProductSection | null): HeadingForm => ({
  title: { en: section?.title?.en ?? '', ar: section?.title?.ar ?? '' },
  highlightText: { en: section?.highlightText?.en ?? '', ar: section?.highlightText?.ar ?? '' },
  subTitle: { en: section?.subTitle?.en ?? '', ar: section?.subTitle?.ar ?? '' },
})

const Products = () => {
  const { data, isLoading, isError } = useGetProductsQuery()

  const [deleteProduct] = useDeleteProductsMutation()
  const [updateHeading, { isLoading: isSaving }] = useUpdateHeadingMutation()

  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [isBulkDeleting, setIsBulkDeleting] = useState(false)

  // Top section state
  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [isEditing, setIsEditing] = useState(false)
  const [form, setForm] = useState<HeadingForm>(toForm())
  const [showErrors, setShowErrors] = useState(false)

  // Hide soft-deleted products
  const products = useMemo(() => (data?.product ?? []).filter((product) => !product.isDeleted), [data])

  // =====================================================
  // FILTER
  // =====================================================

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    if (!keyword) return products

    return products.filter((product) => {
      const searchableText = [product.productName?.en, product.category?.en, product.shortDesc?.en].join(' ').toLowerCase()

      return searchableText.includes(keyword)
    })
  }, [products, search])

  // =====================================================
  // TOP SECTION (ADD / EDIT HEADING)
  // =====================================================

  const savedHeading = toForm(data)
  const headingValues = isEditing ? form : savedHeading
  const isAdding = !data

  const startEditing = () => {
    setForm(toForm(data))
    setShowErrors(false)
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setIsEditing(false)
    setShowErrors(false)
  }

  const handleHeadingChange = (key: FieldKey, value: string) => {
    setForm((prev) => ({ ...prev, [key]: { ...prev[key], [activeLang]: value } }))
  }

  const handleSaveHeading = async (e: React.FormEvent) => {
    e.preventDefault()

    // Every field needs both languages; open the tab that has the first gap
    const missing = LANGS.find(({ key: lang }) => FIELDS.some(({ key }) => form[key][lang].trim().length < 2))

    if (missing) {
      setShowErrors(true)
      setActiveLang(missing.key)
      return
    }

    const trim = (value: Record<Lang, string>) => ({ en: value.en.trim(), ar: value.ar.trim() })

    try {
      await updateHeading({
        title: trim(form.title),
        highlightText: trim(form.highlightText),
        subTitle: trim(form.subTitle),
      }).unwrap()

      cancelEditing()

      await Swal.fire({
        title: isAdding ? 'Heading added' : 'Heading updated',
        icon: 'success',
        timer: 1600,
        showConfirmButton: false,
      })
    } catch (error) {
      await Swal.fire({
        title: 'Save failed',
        text: getErrorMessage(error, 'Unable to save the heading.'),
        icon: 'error',
      })
    }
  }

  // =====================================================
  // PAGINATION
  // =====================================================

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE)
  const safeCurrentPage = totalPages === 0 ? 1 : Math.min(currentPage, totalPages)
  const startIndex = (safeCurrentPage - 1) * PRODUCTS_PER_PAGE
  const endIndex = startIndex + PRODUCTS_PER_PAGE
  const currentProducts = filteredProducts.slice(startIndex, endIndex)

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return

    setCurrentPage(page)
  }

  // =====================================================
  // SELECT
  // =====================================================

  const isAllCurrentPageSelected = currentProducts.length > 0 && currentProducts.every((product) => selectedProducts.includes(product._id))

  const handleSelectProduct = (id: string) => {
    setSelectedProducts((prev) => (prev.includes(id) ? prev.filter((productId) => productId !== id) : [...prev, id]))
  }

  const handleSelectAll = () => {
    const currentPageIds = currentProducts.map((product) => product._id)

    setSelectedProducts((prev) => {
      if (isAllCurrentPageSelected) {
        return prev.filter((id) => !currentPageIds.includes(id))
      }

      return Array.from(new Set([...prev, ...currentPageIds]))
    })
  }

  // =====================================================
  // DELETE
  // =====================================================

  const handleDelete = async (product: IProduct) => {
    const result = await Swal.fire({
      title: 'Delete Product?',
      text: `Are you sure you want to delete "${getText(product.productName) || 'this product'}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
    })

    if (!result.isConfirmed) return

    try {
      await deleteProduct(product._id).unwrap()

      setSelectedProducts((prev) => prev.filter((id) => id !== product._id))

      await Swal.fire({
        title: 'Deleted!',
        text: 'Product deleted successfully.',
        icon: 'success',
        timer: 1600,
        showConfirmButton: false,
      })
    } catch (error) {
      await Swal.fire({
        title: 'Delete Failed',
        text: getErrorMessage(error, 'Unable to delete product.'),
        icon: 'error',
      })
    }
  }

  // =====================================================
  // BULK DELETE
  // =====================================================

  const handleBulkDelete = async () => {
    if (selectedProducts.length === 0) return

    const count = selectedProducts.length

    const result = await Swal.fire({
      title: 'Delete Selected Products?',
      html: `You are about to delete <strong>${count}</strong> selected product${count > 1 ? 's' : ''}.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: `Yes, delete ${count}`,
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      focusCancel: true,
    })

    if (!result.isConfirmed) return

    setIsBulkDeleting(true)

    try {
      const results = await Promise.allSettled(selectedProducts.map((id) => deleteProduct(id).unwrap()))

      // Keep only the ones that failed selected, so the user can retry them
      const failedIds = selectedProducts.filter((_, index) => results[index].status === 'rejected')
      const successCount = results.length - failedIds.length
      const failedCount = failedIds.length

      setSelectedProducts(failedIds)

      if (failedCount === 0) {
        await Swal.fire({
          title: 'Deleted!',
          text: `${successCount} product${successCount > 1 ? 's' : ''} deleted successfully.`,
          icon: 'success',
          timer: 1800,
          showConfirmButton: false,
        })
      } else {
        await Swal.fire({
          title: 'Bulk Delete Completed',
          html: `
            <div class="text-start">
              <p class="mb-1"><strong>${successCount}</strong> deleted successfully.</p>
              <p class="mb-0 text-danger"><strong>${failedCount}</strong> failed to delete.</p>
            </div>
          `,
          icon: successCount > 0 ? 'warning' : 'error',
        })
      }
    } finally {
      setIsBulkDeleting(false)
    }
  }

  // =====================================================
  // LOADING / ERROR (all hooks are above these returns)
  // =====================================================

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />

        <div className="text-muted mt-2">Loading products...</div>
      </div>
    )
  }

  if (isError) {
    return <div className="alert alert-danger">Unable to load products. Please try again.</div>
  }

  return (
    <Row>
      <Col xl={12}>
        {/* =====================================================
            TOP SECTION: TITLE / HIGHLIGHT TEXT / SUB TITLE (EN / AR TABS)
        ===================================================== */}
        <Card className="border-0 shadow-sm mb-4">
          <div className="card-header bg-white border-bottom d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <CardTitle as="h4" className="mb-1">
                Product Heading
              </CardTitle>

              <p className="text-muted mb-0">Title, highlight text and sub title of the products section.</p>
            </div>
          </div>

          <form onSubmit={handleSaveHeading} noValidate>
            <CardBody>
              {/* LANGUAGE TABS */}
              <ul className="nav nav-tabs mb-4" role="tablist">
                {LANGS.map(({ key, label }) => (
                  <li className="nav-item" role="presentation" key={key}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeLang === key}
                      className={`nav-link ${activeLang === key ? 'active' : ''}`}
                      onClick={() => setActiveLang(key)}>
                      {label}
                    </button>
                  </li>
                ))}
              </ul>

              {/* FIELDS */}
              <Row className="g-3" dir={activeLang === 'ar' ? 'rtl' : 'ltr'}>
                {FIELDS.map(({ key, label, multiline }) => {
                  const id = `heading-${key}`
                  const invalid = isEditing && showErrors && headingValues[key][activeLang].trim().length < 2
                  const inputProps = {
                    id,
                    className: `form-control ${invalid ? 'is-invalid' : ''}`,
                    value: headingValues[key][activeLang],
                    readOnly: !isEditing,
                    disabled: isSaving,
                    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => handleHeadingChange(key, e.target.value),
                  }

                  return (
                    <Col key={key} md={multiline ? 12 : 6}>
                      <label className="form-label" htmlFor={id}>
                        {label} ({activeLang === 'ar' ? 'Arabic' : 'English'})*
                      </label>

                      {multiline ? <textarea rows={4} {...inputProps} /> : <input type="text" {...inputProps} />}

                      {invalid && <div className="invalid-feedback d-block">Enter at least 2 characters.</div>}
                    </Col>
                  )
                })}
              </Row>
            </CardBody>

            <CardFooter className="bg-white border-top d-flex justify-content-end gap-2">
              {isEditing ? (
                <>
                  <button key="cancel" type="button" className="btn btn-light" onClick={cancelEditing} disabled={isSaving}>
                    Cancel
                  </button>

                  <button key="save" type="submit" className="btn btn-primary" disabled={isSaving}>
                    {isSaving ? 'Saving...' : isAdding ? 'Save heading' : 'Save changes'}
                  </button>
                </>
              ) : (
                <button key="edit" type="button" className="btn btn-primary" onClick={startEditing}>
                  {isAdding ? 'Add heading' : 'Edit heading'}
                </button>
              )}
            </CardFooter>
          </form>
        </Card>

        {/* =====================================================
            BOTTOM SECTION: PRODUCT LIST
        ===================================================== */}
        <Card className="border-0 shadow-sm">
          {/* HEADER */}
          <div className="card-header bg-white border-bottom d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <CardTitle as="h4" className="mb-1">
                All Products
              </CardTitle>

              <p className="text-muted mb-0">Manage product information and specifications.</p>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              {selectedProducts.length > 0 && (
                <span className="badge bg-primary-subtle text-primary px-3 py-2">{selectedProducts.length} Selected</span>
              )}

              <button
                type="button"
                className="btn btn-danger btn-sm d-flex align-items-center gap-2"
                onClick={handleBulkDelete}
                disabled={selectedProducts.length === 0 || isBulkDeleting}
                title={
                  selectedProducts.length === 0
                    ? 'Select products to bulk delete'
                    : `Delete ${selectedProducts.length} selected product${selectedProducts.length > 1 ? 's' : ''}`
                }>
                {isBulkDeleting ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <IconifyIcon icon="solar:trash-bin-minimalistic-2-bold-duotone" width={17} />
                    Bulk Delete
                  </>
                )}
              </button>

              <div className="position-relative" style={{ minWidth: 250 }}>
                <input
                  type="search"
                  className="form-control ps-5"
                  placeholder="Search products..."
                  autoComplete="off"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setCurrentPage(1)
                  }}
                />

                <IconifyIcon
                  icon="solar:magnifer-linear"
                  width={18}
                  className="position-absolute top-50 inset-s-0 translate-middle-y ms-3 text-muted"
                />
              </div>

              <AddProductsDrawer />
            </div>
          </div>

          <CardBody>
            {/* TOP CONTROLS */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
              <div className="d-flex align-items-center gap-2">
                <input
                  id="selectAllProducts"
                  type="checkbox"
                  className="form-check-input mt-0"
                  checked={isAllCurrentPageSelected}
                  disabled={isBulkDeleting}
                  onChange={handleSelectAll}
                />

                <label htmlFor="selectAllProducts" className="mb-0 text-muted" style={{ cursor: 'pointer' }}>
                  Select all on this page
                </label>
              </div>

              <div className="text-muted small">
                <strong>{filteredProducts.length}</strong> Products
              </div>
            </div>

            {/* PRODUCT CARDS */}
            <Row className="g-4">
              {currentProducts.length > 0 ? (
                currentProducts.map((product, index) => {
                  const isSelected = selectedProducts.includes(product._id)
                  const productImage = product.images?.[0]
                  const nameEn = getText(product.productName) || 'Unnamed Product'
                  const categoryLabel = getText(product.category) || 'N/A'
                  const shortDesc = getText(product.shortDesc)

                  // Only specs that have English content
                  const englishSpecs = (product.specifications ?? []).filter((spec) => getText(spec.label) || getText(spec.value))
                  const specs = englishSpecs.slice(0, MAX_SPEC_PREVIEW)
                  const extraSpecs = englishSpecs.length - specs.length

                  return (
                    <Col key={product._id} xxl={4} xl={4} lg={6} md={6} sm={12}>
                      <Card className={`product-modern-card h-100 ${isSelected ? 'product-card-selected' : ''}`}>
                        {/* IMAGE AREA */}
                        <div className="product-card-image-area">
                          <div className="product-card-checkbox">
                            <input
                              type="checkbox"
                              className="form-check-input mt-0"
                              checked={isSelected}
                              aria-label={`Select ${nameEn}`}
                              onChange={() => handleSelectProduct(product._id)}
                            />
                          </div>

                          {product.images?.length > 1 && (
                            <div className="product-card-status">
                              <span className="badge bg-dark bg-opacity-75 text-white">
                                <IconifyIcon icon="solar:gallery-bold" className="me-1" />
                                {product.images.length}
                              </span>
                            </div>
                          )}

                          {productImage ? (
                            <Image src={productImage} alt={nameEn} width={500} height={320} unoptimized className="product-card-image" />
                          ) : (
                            <div className="product-image-placeholder">
                              <div className="text-center">
                                <IconifyIcon icon="solar:gallery-bold-duotone" width={55} />

                                <div className="small mt-2">No Image</div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* BODY */}
                        <CardBody className="p-3 d-flex flex-column">
                          <div className="mb-2">
                            <span className="product-category-badge">{categoryLabel}</span>
                          </div>

                          <h5 className="product-card-name mb-1">{nameEn}</h5>

                          {shortDesc && <p className="product-short-desc text-muted small mb-3">{shortDesc}</p>}

                          {specs.length > 0 ? (
                            <Row className="g-2">
                              {specs.map((spec, specIndex) => (
                                <Col xs={6} key={`${product._id}-spec-${specIndex}`}>
                                  <div className="product-detail-box">
                                    <div className="min-w-0">
                                      <span>{getText(spec.label) || 'N/A'}</span>

                                      <strong>{getText(spec.value) || 'N/A'}</strong>
                                    </div>
                                  </div>
                                </Col>
                              ))}
                            </Row>
                          ) : (
                            <div className="text-muted small">No specifications added.</div>
                          )}

                          {extraSpecs > 0 && (
                            <div className="text-muted small mt-2">
                              +{extraSpecs} more specification{extraSpecs > 1 ? 's' : ''}
                            </div>
                          )}

                          <div className="d-flex justify-content-between align-items-center mt-3 product-stock-box">
                            <div className="d-flex align-items-center gap-2">
                              <div className="product-stock-icon">
                                <IconifyIcon icon="solar:calendar-linear" width={18} />
                              </div>

                              <div>
                                <small className="text-muted d-block">Added On</small>

                                <strong>{product.createdAt || 'N/A'}</strong>
                              </div>
                            </div>
                          </div>
                        </CardBody>

                        {/* FOOTER */}
                        <div className="product-card-footer border-top p-3">
                          <div className="d-flex align-items-center justify-content-between gap-2">
                            <span className="text-muted small">#{startIndex + index + 1}</span>

                            <div className="d-flex align-items-center gap-2">
                              <Link
                                href={`/products/view/${product._id}`}
                                className="btn btn-soft-info btn-sm product-action-btn"
                                title="View Product">
                                <IconifyIcon icon="solar:eye-bold-duotone" width={18} />
                              </Link>

                              <Link
                                href={`/products/edit/${product._id}`}
                                className="btn btn-soft-dark btn-sm product-action-btn"
                                title="Edit Product">
                                <IconifyIcon icon="solar:pen-2-broken" />
                              </Link>

                              <button
                                type="button"
                                className="btn btn-soft-danger btn-sm product-action-btn"
                                title="Delete Product"
                                onClick={() => handleDelete(product)}>
                                <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </Col>
                  )
                })
              ) : (
                <Col xs={12}>
                  <div className="text-center py-5">
                    <div className="product-empty-icon mx-auto mb-3">
                      <IconifyIcon icon="solar:box-minimalistic-linear" width={38} />
                    </div>

                    <h5 className="mb-1">No Products Found</h5>

                    <p className="text-muted mb-0">{search ? 'Try searching with another keyword.' : 'Add your first product to get started.'}</p>
                  </div>
                </Col>
              )}
            </Row>
          </CardBody>

          {/* PAGINATION */}
          <CardFooter className="bg-white border-top">
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
              <div className="text-muted small">
                Showing {filteredProducts.length > 0 ? startIndex + 1 : 0} to {Math.min(endIndex, filteredProducts.length)} of{' '}
                {filteredProducts.length} products
              </div>

              {totalPages > 1 && (
                <nav aria-label="Product pagination">
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${safeCurrentPage === 1 ? 'disabled' : ''}`}>
                      <button type="button" className="page-link" onClick={() => handlePageChange(safeCurrentPage - 1)}>
                        Previous
                      </button>
                    </li>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <li key={page} className={`page-item ${safeCurrentPage === page ? 'active' : ''}`}>
                        <button type="button" className="page-link" onClick={() => handlePageChange(page)}>
                          {page}
                        </button>
                      </li>
                    ))}

                    <li className={`page-item ${safeCurrentPage === totalPages ? 'disabled' : ''}`}>
                      <button type="button" className="page-link" onClick={() => handlePageChange(safeCurrentPage + 1)}>
                        Next
                      </button>
                    </li>
                  </ul>
                </nav>
              )}
            </div>
          </CardFooter>
        </Card>

        <style jsx global>{`
          .product-modern-card {
            position: relative;
            overflow: hidden;
            border: 1px solid #e7ebf0;
            border-radius: 16px;
            background: #ffffff;
            transition:
              transform 0.2s ease,
              box-shadow 0.2s ease,
              border-color 0.2s ease;
          }

          .product-modern-card:hover {
            transform: translateY(-3px);
            border-color: #cbd5e1;
            box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
          }

          .product-card-selected {
            border-color: var(--bs-primary);
            box-shadow: 0 0 0 2px rgba(var(--bs-primary-rgb), 0.08);
          }

          .product-card-image-area {
            position: relative;
            width: 100%;
            height: 220px;
            overflow: hidden;
            background: #f7f8fa;
          }

          .product-card-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform 0.3s ease;
          }

          .product-modern-card:hover .product-card-image {
            transform: scale(1.03);
          }

          .product-image-placeholder {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #a1a9b7;
            background: linear-gradient(135deg, #f8fafc, #f1f4f8);
          }

          .product-card-checkbox {
            position: absolute;
            top: 13px;
            left: 13px;
            z-index: 5;
            width: 34px;
            height: 34px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 9px;
            background: rgba(255, 255, 255, 0.94);
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.09);
          }

          .product-card-status {
            position: absolute;
            top: 13px;
            right: 13px;
            z-index: 5;
          }

          .product-category-badge {
            display: inline-flex;
            align-items: center;
            padding: 4px 8px;
            border-radius: 6px;
            color: var(--bs-primary);
            background: rgba(var(--bs-primary-rgb), 0.08);
            font-size: 11px;
            font-weight: 600;
          }

          .product-card-name {
            min-height: 28px;
            color: #263244;
            font-size: 16px;
            line-height: 1.4;
            font-weight: 700;
          }

          .product-short-desc {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }

          .product-detail-box {
            height: 100%;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 9px;
            border-radius: 9px;
            border: 1px solid #edf0f4;
            background: #fafbfc;
          }

          .product-detail-box span {
            display: block;
            overflow: hidden;
            color: #8b95a5;
            font-size: 10px;
            white-space: nowrap;
            text-overflow: ellipsis;
          }

          .product-detail-box strong {
            display: block;
            overflow: hidden;
            color: #3b4657;
            font-size: 12px;
            font-weight: 600;
            white-space: nowrap;
            text-overflow: ellipsis;
          }

          .product-stock-box {
            padding: 10px;
            border-radius: 9px;
            background: #f8fafc;
            border: 1px solid #edf0f4;
          }

          .product-stock-icon {
            width: 34px;
            height: 34px;
            min-width: 34px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            color: var(--bs-primary);
            background: #ffffff;
            border: 1px solid #e6eaf0;
          }

          .product-card-footer {
            background: #fafbfc;
          }

          .product-action-btn {
            width: 34px;
            height: 34px;
            padding: 0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }

          .product-empty-icon {
            width: 72px;
            height: 72px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            color: var(--bs-primary);
            background: rgba(var(--bs-primary-rgb), 0.08);
          }

          .min-w-0 {
            min-width: 0;
          }

          @media (max-width: 575.98px) {
            .product-card-image-area {
              height: 200px;
            }
          }
        `}</style>
      </Col>
    </Row>
  )
}

export default Products
