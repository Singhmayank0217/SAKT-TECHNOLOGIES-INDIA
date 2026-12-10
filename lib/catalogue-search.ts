import type { CatalogueCategory, CatalogueProduct } from '@/lib/catalogue-types'

/** Text a product can be found by: name, category, short/full description and specification labels + values. */
export function productSearchText(product: CatalogueProduct, categories: CatalogueCategory[]) {
  const categoryName = categories.find((category) => category.id === product.category_id)?.name ?? ''
  const specText = (product.specifications ?? []).map((spec) => `${spec.label} ${spec.value}`).join(' ')
  return `${product.name} ${categoryName} ${product.short_description ?? ''} ${product.description ?? ''} ${specText}`.toLowerCase()
}

/** Shared by the server catalogue service and the client-side product browser so both search identically. */
export function filterProducts(products: CatalogueProduct[], categories: CatalogueCategory[], { query = '', categorySlug = 'all' }: { query?: string; categorySlug?: string }) {
  const normalized = query.trim().toLowerCase()
  const categoryId = categorySlug === 'all' ? null : categories.find((category) => category.slug === categorySlug)?.id
  return products.filter((product) => {
    const matchesCategory = categorySlug === 'all' || (categoryId !== undefined && product.category_id === categoryId)
    return matchesCategory && (!normalized || productSearchText(product, categories).includes(normalized))
  })
}
