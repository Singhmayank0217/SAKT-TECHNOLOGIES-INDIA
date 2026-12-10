import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { SiteFooter } from '@/components/frontend/layout/site-footer'
import { SiteHeader } from '@/components/frontend/layout/site-header'
import { ProductGallery } from '@/components/frontend/products/product-gallery'
import { ProductImage } from '@/components/frontend/products/product-image'
import { getAllProducts, getCategoryById, getProductBySlug, getRelatedProducts } from '@/lib/catalogue'
import { productImage } from '@/lib/product-image'

export async function generateStaticParams() {
  const products = await getAllProducts()
  return products.map((product) => ({ slug: product.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug)
  if (!product) return { title: 'Product details' }
  const description = product.seo_description ?? product.short_description ?? product.name
  return {
    title: product.seo_title ?? product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { title: product.name, description, images: [{ url: productImage(product), alt: product.name }] },
  }
}

function paragraphs(text: string | null) {
  return (text ?? '').split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean)
}

function DescriptionBlock({ text }: { text: string | null }) {
  return <>{paragraphs(text).map((paragraph, index) => {
    const isHeading = paragraph.length < 70 && !/[.!?]$/.test(paragraph) && !paragraph.includes('\n')
    return isHeading ? <p key={index} className="product-description-heading"><strong>{paragraph}</strong></p> : <p key={index}>{paragraph.split('\n').map((line, lineIndex) => <span key={lineIndex}>{lineIndex > 0 && <br />}{line}</span>)}</p>
  })}</>
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProductBySlug((await params).slug)
  if (!product) notFound()
  const [category, related] = await Promise.all([getCategoryById(product.category_id), getRelatedProducts(product.id, product.category_id)])
  const images = [...(product.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)
  const galleryImages = images.length ? images : [{ image_url: productImage(product), alt_text: product.name, sort_order: 1 }]
  const introParagraph = paragraphs(product.description).find((paragraph) => paragraph.length >= 70)?.match(/^(.+?[.!?])(\s+.+?[.!?])?(\s|$)/)?.slice(1, 3).join('').trim()
  const specifications = product.specifications ?? []
  const faqs = product.faqs ?? []
  const enquiryText = `Hello, I would like to enquire about ${product.name}.`

  return <><SiteHeader /><main className="inner-page product-detail-page"><div className="site-container"><nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/products">Products</Link>{category && <><span aria-hidden="true">/</span><Link href={`/products?category=${category.slug}`}>{category.name}</Link></>}<span aria-hidden="true">/</span><span>{product.name}</span></nav><div className="product-detail-grid"><ProductGallery images={galleryImages} name={product.name} /><div className="product-detail-copy"><p className="eyebrow">{category?.name ?? 'SAKT PRODUCT'}</p><h1>{product.name}</h1>{product.short_description && <p className="product-detail-lede">{product.short_description}</p>}{introParagraph && <p>{introParagraph}</p>}<a className="button button-orange" href={`https://wa.me/917315121916?text=${encodeURIComponent(enquiryText)}`} target="_blank" rel="noreferrer">Send an enquiry <ArrowRight aria-hidden="true" size={17} /></a><p className="availability-note">Specifications and availability are confirmed on enquiry. <Link href={`/contact?product=${encodeURIComponent(product.name)}`}>Use the enquiry form</Link></p></div></div>
      <div className="product-information-grid"><section className="product-information"><p className="eyebrow">PRODUCT INFORMATION</p><h2>Details</h2>{product.description ? <div className="product-description"><DescriptionBlock text={product.description} /></div> : <p>Contact our team for detailed product information.</p>}</section><section className="product-information"><p className="eyebrow">APPLICATIONS</p><h2>Where it fits</h2>{product.applications?.length ? <ul className="application-list">{product.applications.map((application) => <li key={application}><Check aria-hidden="true" size={16} />{application}</li>)}</ul> : <p>Contact our team to discuss the right application for your requirements.</p>}</section></div>
      {specifications.length > 0 && <section className="trade-information product-specifications"><p className="eyebrow">SPECIFICATIONS</p><h2>Product specification</h2><dl>{specifications.map((spec) => <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>)}</dl></section>}
      {Object.keys(product.trade_information ?? {}).length > 0 && <section className="trade-information"><p className="eyebrow">TRADE INFORMATION</p><h2>Enquiry details</h2><dl>{Object.entries(product.trade_information ?? {}).map(([key, value]) => <div key={key}><dt>{key.replaceAll('_', ' ')}</dt><dd>{String(value)}</dd></div>)}</dl></section>}
      {faqs.length > 0 && <section className="product-faqs"><p className="eyebrow">FAQS</p><h2>Frequently asked questions</h2><div className="product-faq-list">{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div></section>}
      {related.length > 0 && <section className="related-products"><div className="section-heading-row"><div><p className="eyebrow">EXPLORE MORE</p><h2>Related products.</h2></div><Link className="text-link" href={category ? `/products?category=${category.slug}` : '/products'}>{category ? `All ${category.name} products` : 'All products'} <ArrowRight aria-hidden="true" size={16} /></Link></div><div className="featured-product-grid">{related.map((item) => <article className="featured-product-card" key={item.id}><Link className="featured-product-image" href={`/products/${item.slug}`}><ProductImage src={productImage(item)} alt={item.name} fill sizes="(max-width: 760px) 48vw, 25vw" /></Link><div className="featured-product-copy"><h3><Link href={`/products/${item.slug}`}>{item.name}</Link></h3><p>{item.short_description}</p><Link className="text-link" href={`/products/${item.slug}`}>View details <ArrowRight aria-hidden="true" size={16} /></Link></div></article>)}</div></section>}
      <Link className="back-to-catalogue" href="/products"><ArrowLeft aria-hidden="true" size={16} /> Back to product catalogue</Link></div></main><SiteFooter />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: product.name, description: product.seo_description ?? product.short_description ?? undefined, image: galleryImages.map((image) => image.image_url), category: category?.name, brand: { '@type': 'Organization', name: 'SAKT Technologies India' } }).replace(/</g, '\\u003c') }} /></>
}
