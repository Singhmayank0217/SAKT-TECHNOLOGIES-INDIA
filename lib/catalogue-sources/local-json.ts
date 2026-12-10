import categoriesData from '@/data/categories.json'
import productsData from '@/data/products.json'
import type { CatalogueSource } from '@/lib/catalogue-source'
import type { CatalogueCategory, CatalogueProduct } from '@/lib/catalogue-types'

type LocalCategory = (typeof categoriesData)[number]
type LocalProduct = (typeof productsData)[number]

function toCategory(category: LocalCategory): CatalogueCategory {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    image_url: category.image_url,
    sort_order: category.sort_order,
  }
}

function toProduct(product: LocalProduct): CatalogueProduct {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    category_id: product.category_id,
    short_description: product.shortDescription,
    description: product.description,
    applications: product.applications,
    trade_information: product.tradeInformation as Record<string, unknown>,
    featured: product.featured,
    sort_order: product.sort_order,
    product_images: product.images.map(({ image_url, alt_text, sort_order }) => ({ image_url, alt_text, sort_order })),
    specifications: product.specifications,
    faqs: product.faqs,
    seo_title: product.seo.title,
    seo_description: product.seo.description,
    original_url: product.originalUrl,
  }
}

/**
 * Catalogue extracted from the original SAKT website. data/categories.json and data/products.json are the
 * single source of truth for the client presentation version. No network access, no environment variables.
 */
export const localJsonCatalogueSource: CatalogueSource = {
  name: 'local-json',
  loadCategories: () => categoriesData.filter((category) => category.status === 'published').map(toCategory).sort((a, b) => a.sort_order - b.sort_order),
  loadProducts: () => productsData.filter((product) => product.status === 'published').map(toProduct).sort((a, b) => a.sort_order - b.sort_order),
}
