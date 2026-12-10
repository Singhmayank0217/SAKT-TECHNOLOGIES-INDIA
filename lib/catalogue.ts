import { cache } from 'react'
import { activeCatalogueSource } from '@/lib/catalogue-source'
import { filterProducts } from '@/lib/catalogue-search'
import type { CatalogueCategory, CatalogueProduct } from '@/lib/catalogue-types'

/**
 * Catalogue service. Every page and component reads catalogue data through these functions.
 * The data itself comes from `activeCatalogueSource` (local JSON for the client presentation version).
 */
const loadCatalogue = cache(async () => {
  const [categories, products] = await Promise.all([activeCatalogueSource.loadCategories(), activeCatalogueSource.loadProducts()])
  return { categories, products }
})

export async function getCatalogue(): Promise<{ categories: CatalogueCategory[]; products: CatalogueProduct[] }> {
  return loadCatalogue()
}

export async function getAllProducts() {
  return (await loadCatalogue()).products
}

export async function getAllCategories() {
  return (await loadCatalogue()).categories
}

export async function getProductBySlug(slug: string) {
  return (await getAllProducts()).find((product) => product.slug === slug) ?? null
}

export async function getCategoryBySlug(slug: string) {
  return (await getAllCategories()).find((category) => category.slug === slug) ?? null
}

export async function getCategoryById(id: string | null) {
  if (!id) return null
  return (await getAllCategories()).find((category) => category.id === id) ?? null
}

export async function getProductsByCategory(categorySlug: string) {
  const { categories, products } = await loadCatalogue()
  return filterProducts(products, categories, { categorySlug })
}

export async function getFeaturedProducts(limit = 8) {
  return (await getAllProducts()).filter((product) => product.featured).slice(0, limit)
}

export async function getRelatedProducts(productId: string, categoryId: string | null, limit = 3) {
  if (!categoryId) return []
  return (await getAllProducts()).filter((product) => product.category_id === categoryId && product.id !== productId).slice(0, limit)
}

export async function searchProducts(query: string, categorySlug = 'all') {
  const { categories, products } = await loadCatalogue()
  return filterProducts(products, categories, { query, categorySlug })
}
