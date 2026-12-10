export type CatalogueCategory = {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  sort_order: number
}

export type ProductSpecification = { label: string; value: string }
export type ProductFaq = { question: string; answer: string }

export type CatalogueProduct = {
  id: string
  name: string
  slug: string
  category_id: string | null
  short_description: string | null
  description: string | null
  applications: string[] | null
  trade_information: Record<string, unknown> | null
  featured: boolean
  sort_order: number
  product_images: { image_url: string; alt_text: string | null; sort_order: number }[]
  /** Extended fields migrated from the original SAKT catalogue. Optional so a future database source can omit them. */
  specifications?: ProductSpecification[] | null
  faqs?: ProductFaq[] | null
  seo_title?: string | null
  seo_description?: string | null
  original_url?: string | null
}
