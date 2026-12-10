import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFooter } from '@/components/frontend/layout/site-footer'
import { SiteHeader } from '@/components/frontend/layout/site-header'
import { ProductBrowser } from '@/components/frontend/products/product-browser'
import { getAllCategories, getAllProducts } from '@/lib/catalogue'

export const metadata: Metadata = { title: 'Product Catalogue', description: 'Browse security, safety, retail and material-handling products from SAKT Technologies India.' }

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [categories, products, { category }] = await Promise.all([getAllCategories(), getAllProducts(), searchParams])
  return <><SiteHeader /><main className="inner-page catalogue-page"><div className="site-container"><nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span>Products</span></nav><header className="inner-page-heading"><p className="eyebrow">SAKT TECHNOLOGIES INDIA</p><h1>Our product <em>catalogue.</em></h1><p>Explore our published product range for security, safety, retail and material handling. Contact our team for current specifications and availability.</p></header><ProductBrowser key={category ?? 'all'} products={products} categories={categories} initialCategory={category} /></div></main><SiteFooter /></>
}
