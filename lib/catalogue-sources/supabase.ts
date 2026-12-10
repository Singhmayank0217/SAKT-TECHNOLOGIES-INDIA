/**
 * NOT USED BY THE WEBSITE YET — prepared for after client approval.
 *
 * Supabase implementation of CatalogueSource. Nothing imports this file, so the running site never
 * initialises Supabase or reads Supabase environment variables. To switch over later:
 *   1. apply supabase/migrations/*.sql and run `npm run catalogue:import`
 *   2. in lib/catalogue-source.ts, export `supabaseCatalogueSource as activeCatalogueSource` from this file
 */
import { createSupabaseServerClient } from '@/lib/supabase/server'
import type { CatalogueSource } from '@/lib/catalogue-source'
import type { CatalogueCategory, CatalogueProduct } from '@/lib/catalogue-types'

const CATEGORY_COLUMNS = 'id,name,slug,description,image_url,sort_order'
const PRODUCT_COLUMNS = 'id,name,slug,category_id,short_description,description,applications,trade_information,featured,sort_order,product_images(image_url,alt_text,sort_order),specifications,faqs,seo_title,seo_description,original_url'

async function client() {
  const supabase = await createSupabaseServerClient()
  if (!supabase) throw new Error('Supabase catalogue source selected but NEXT_PUBLIC_SUPABASE_URL / key are not set.')
  return supabase
}

export const supabaseCatalogueSource: CatalogueSource = {
  name: 'supabase',
  async loadCategories() {
    const { data, error } = await (await client()).from('categories').select(CATEGORY_COLUMNS).eq('status', 'published').order('sort_order')
    if (error) throw error
    return (data ?? []) as CatalogueCategory[]
  },
  async loadProducts() {
    const { data, error } = await (await client()).from('products').select(PRODUCT_COLUMNS).eq('status', 'published').order('sort_order')
    if (error) throw error
    return (data ?? []) as unknown as CatalogueProduct[]
  },
}
