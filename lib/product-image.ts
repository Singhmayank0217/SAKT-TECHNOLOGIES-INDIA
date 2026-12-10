import type { CatalogueProduct } from '@/lib/catalogue-types'

/** Neutral tile shown when a product has no image or its file fails to load (never another product's photo). */
export const PRODUCT_IMAGE_FALLBACK = '/products/image-unavailable.svg'

export function productImage(product: CatalogueProduct) {
  return [...(product.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order)[0]?.image_url ?? PRODUCT_IMAGE_FALLBACK
}
