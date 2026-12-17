'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Card, CardBody, CardHeader, Col, Row } from 'react-bootstrap'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { ISpecifications, useGetProductsByIdQuery } from '@/store/productsApi'

// =====================================================
// HELPERS
// =====================================================

const getErrorMessage = (error: unknown, fallback: string): string => {
  const err = error as { data?: { message?: string }; message?: string; error?: string } | undefined

  return err?.data?.message || err?.message || err?.error || fallback
}

const formatDate = (value?: string): string => {
  if (!value) return 'N/A'

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

/**
 * Renders HTML coming from the rich-text editor.
 * NOTE: sanitize with DOMPurify before rendering if this content can come from untrusted users.
 */
const renderHtml = (html?: string) => {
  if (!html || !html.trim()) {
    return <p className="text-muted mb-0">No information available.</p>
  }

  return <div className="product-rich-content" dangerouslySetInnerHTML={{ __html: html }} />
}

/** Bilingual two-column table used for specifications */
const SpecsTable = ({ rows }: { rows?: ISpecifications[] }) => {
  if (!rows || rows.length === 0) {
    return <p className="text-muted mb-0">No specifications available.</p>
  }

  return (
    <div className="table-responsive">
      <table className="table table-bordered align-middle mb-0">
        <thead className="table-light">
          <tr>
            <th style={{ width: 50 }}>#</th>
            <th>Label (EN)</th>
            <th>Value (EN)</th>
            <th className="text-end">Label (AR)</th>
            <th className="text-end">Value (AR)</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <td>{index + 1}</td>
              <td>{row.label?.en || '-'}</td>
              <td>{row.value?.en || '-'}</td>
              <td dir="rtl" className="text-end">
                {row.label?.ar || '-'}
              </td>
              <td dir="rtl" className="text-end">
                {row.value?.ar || '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// =====================================================
// DETAILS PAGE
// =====================================================

const ProductsDetails = () => {
  const params = useParams<{ id: string }>()

  const productId = typeof params?.id === 'string' ? params.id : ''

  const [selectedImage, setSelectedImage] = useState(0)

  const {
    data: product,
    isLoading,
    isError,
    error,
  } = useGetProductsByIdQuery(productId, {
    skip: !productId,
  })

  if (!productId) {
    return <div className="alert alert-danger">Product id is missing.</div>
  }

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />

        <div className="text-muted mt-2">Loading product details...</div>
      </div>
    )
  }

  if (isError) {
    return <div className="alert alert-danger">{getErrorMessage(error, 'Unable to load product details.')}</div>
  }

  if (!product || product.isDeleted) {
    return <div className="alert alert-warning">Product not found.</div>
  }

  const images = product.images || []
  const activeImage = images[Math.min(selectedImage, Math.max(images.length - 1, 0))] || ''
  const nameEn = product.productName?.en?.trim() || product.productName?.ar?.trim() || 'Unnamed Product'

  const infoItems = [
    { label: 'Category (EN)', value: product.category?.en || 'N/A' },
    { label: 'Category (AR)', value: product.category?.ar || 'N/A', rtl: true },
    { label: 'Created', value: formatDate(product.createdAt) },
    { label: 'Updated', value: formatDate(product.updatedAt) },
  ]

  return (
    <>
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <h4 className="mb-1 fw-bold">Product Details</h4>

          <p className="text-muted mb-0">View complete product information and specifications.</p>
        </div>

        <div className="d-flex gap-2">
          <Link href="/products" className="btn btn-light d-flex align-items-center gap-2">
            <IconifyIcon icon="solar:arrow-left-linear" width={18} />
            Back
          </Link>

          <Link href={`/products/edit/${product._id}`} className="btn btn-primary d-flex align-items-center gap-2">
            <IconifyIcon icon="solar:pen-2-bold-duotone" width={18} />
            Edit Product
          </Link>
        </div>
      </div>

      <Row className="g-4">
        {/* GALLERY */}
        <Col xl={4}>
          <Card className="border-0 shadow-sm h-100">
            <CardBody>
              <div className="product-details-main-image mb-3">
                {activeImage ? (
                  <Image src={activeImage} alt={nameEn} width={700} height={700} unoptimized className="w-100 h-100 object-fit-cover rounded" />
                ) : (
                  <div className="product-details-placeholder">
                    <IconifyIcon icon="solar:gallery-bold-duotone" width={55} />

                    <span className="mt-2">No Image</span>
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="d-flex gap-2 flex-wrap">
                  {images.map((image, index) => (
                    <button
                      type="button"
                      key={`${image}-${index}`}
                      className={`product-details-thumb ${index === selectedImage ? 'is-active' : ''}`}
                      onClick={() => setSelectedImage(index)}
                      aria-label={`Show image ${index + 1}`}>
                      <Image src={image} alt={`${nameEn} ${index + 1}`} width={80} height={80} unoptimized className="w-100 h-100 object-fit-cover" />
                    </button>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </Col>

        {/* SUMMARY */}
        <Col xl={8}>
          <Card className="border-0 shadow-sm h-100">
            <CardBody>
              <div className="mb-3">
                <h3 className="mb-1">{nameEn}</h3>

                {product.productName?.ar && (
                  <h5 dir="rtl" className="text-muted fw-normal mb-2 text-end">
                    {product.productName.ar}
                  </h5>
                )}

                <div className="text-muted small">ID: {product._id}</div>
              </div>

              <Row className="g-3">
                {infoItems.map((item) => (
                  <Col md={6} key={item.label}>
                    <div className="product-info-box" dir={item.rtl ? 'rtl' : undefined}>
                      <span>{item.label}</span>
                      <strong>{item.value}</strong>
                    </div>
                  </Col>
                ))}
              </Row>

              <Row className="g-3 mt-1">
                <Col md={6}>
                  <div className="product-info-box">
                    <span>Short Description (EN)</span>
                    <strong className="fw-normal">{product.shortDesc?.en || 'N/A'}</strong>
                  </div>
                </Col>

                <Col md={6}>
                  <div className="product-info-box" dir="rtl">
                    <span>Short Description (AR)</span>
                    <strong className="fw-normal">{product.shortDesc?.ar || 'N/A'}</strong>
                  </div>
                </Col>
              </Row>
            </CardBody>
          </Card>
        </Col>

        {/* SPECIFICATIONS */}
        <Col xs={12}>
          <Card className="border-0 shadow-sm">
            <CardHeader className="bg-white">
              <h5 className="mb-0">Specifications</h5>
            </CardHeader>

            <CardBody>
              <SpecsTable rows={product.specifications} />
            </CardBody>
          </Card>
        </Col>

        {/* DESCRIPTION */}
        <Col xl={6}>
          <Card className="border-0 shadow-sm h-100">
            <CardHeader className="bg-white">
              <h5 className="mb-0">Description (EN)</h5>
            </CardHeader>

            <CardBody>{renderHtml(product.desc?.en)}</CardBody>
          </Card>
        </Col>

        <Col xl={6}>
          <Card className="border-0 shadow-sm h-100">
            <CardHeader className="bg-white">
              <h5 className="mb-0 text-end">Description (AR)</h5>
            </CardHeader>

            <CardBody dir="rtl">{renderHtml(product.desc?.ar)}</CardBody>
          </Card>
        </Col>
      </Row>

      <style jsx global>{`
        .product-details-main-image {
          width: 100%;
          height: 340px;
          overflow: hidden;
          border-radius: 12px;
          background: #f8fafc;
          border: 1px solid #edf0f4;
        }

        .product-details-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #9aa4b2;
        }

        .product-details-thumb {
          width: 70px;
          height: 70px;
          padding: 0;
          overflow: hidden;
          border-radius: 8px;
          border: 2px solid #e5e7eb;
          background: transparent;
          cursor: pointer;
        }

        .product-details-thumb.is-active {
          border-color: var(--bs-primary);
        }

        .product-info-box {
          height: 100%;
          padding: 13px;
          border-radius: 10px;
          border: 1px solid #edf0f4;
          background: #fafbfc;
        }

        .product-info-box span {
          display: block;
          color: #8b95a5;
          font-size: 12px;
          margin-bottom: 4px;
        }

        .product-info-box strong {
          display: block;
          color: #334155;
          font-size: 14px;
          word-break: break-word;
        }

        .product-rich-content {
          color: #475569;
          line-height: 1.75;
        }

        .product-rich-content > :last-child {
          margin-bottom: 0;
        }

        .object-fit-cover {
          object-fit: cover;
        }

        @media (max-width: 767.98px) {
          .product-details-main-image {
            height: 260px;
          }
        }
      `}</style>
    </>
  )
}

export default ProductsDetails
