'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import type { CatalogueCategory, CatalogueProduct } from '@/lib/catalogue-types'
import { filterProducts } from '@/lib/catalogue-search'
import { productImage } from '@/lib/product-image'
import { ProductImage } from '@/components/frontend/products/product-image'

export function ProductBrowser({ products, categories, initialCategory }: { products: CatalogueProduct[]; categories: CatalogueCategory[]; initialCategory?: string }) {
  const [query, setQuery] = useState('')
  const [categorySlug, setCategorySlug] = useState(initialCategory && categories.some((category) => category.slug === initialCategory) ? initialCategory : 'all')
  const filtered = useMemo(() => filterProducts(products, categories, { query, categorySlug }), [categories, categorySlug, products, query])

  return <>
    <div className="catalogue-toolbar">
      <label className="catalogue-search"><Search aria-hidden="true" size={18} /><span className="sr-only">Search products</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products" /></label>
      <label className="catalogue-category-select"><span className="sr-only">Filter by category</span><select value={categorySlug} onChange={(event) => setCategorySlug(event.target.value)}><option value="all">All categories</option>{categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></label>
      <p className="catalogue-result-count">{filtered.length} {filtered.length === 1 ? 'product' : 'products'}</p>
    </div>
    {filtered.length ? <div className="featured-product-grid catalogue-product-grid">{filtered.map((product) => <article className="featured-product-card" key={product.id}>
      <Link className="featured-product-image" href={`/products/${product.slug}`}><ProductImage src={productImage(product)} alt={product.name} fill sizes="(max-width: 760px) 48vw, 25vw" /></Link>
      <div className="featured-product-copy"><p className="featured-product-category">{categories.find((category) => category.id === product.category_id)?.name ?? 'SAKT product'}</p><h2><Link href={`/products/${product.slug}`}>{product.name}</Link></h2><p>{product.short_description}</p><div className="product-card-actions"><Link href={`/products/${product.slug}`}>View details <ArrowRight aria-hidden="true" size={15} /></Link><a href={`https://wa.me/917315121916?text=${encodeURIComponent(`Hello, I would like to enquire about ${product.name}.`)}`} target="_blank" rel="noreferrer">Send enquiry <ArrowRight aria-hidden="true" size={15} /></a></div></div>
    </article>)}</div> : <div className="catalogue-empty"><h2>No products found</h2><p>Try a different search or choose another category.</p><button className="button button-navy" type="button" onClick={() => { setQuery(''); setCategorySlug('all') }}>Clear filters</button></div>}
  </>
}
