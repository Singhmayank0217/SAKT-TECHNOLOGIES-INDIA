import type { CatalogueCategory, CatalogueProduct } from '@/lib/catalogue-types'

/**
 * Where the catalogue comes from. The catalogue service (lib/catalogue.ts) only talks to this interface,
 * so pages and components never know whether data is local JSON or a database.
 *
 * Client presentation version: local JSON (lib/catalogue-sources/local-json.ts).
 * After approval: implement this interface for Supabase/CMS and switch `activeCatalogueSource` below.
 */
export type CatalogueSource = {
  name: string
  loadCategories(): Promise<CatalogueCategory[]> | CatalogueCategory[]
  loadProducts(): Promise<CatalogueProduct[]> | CatalogueProduct[]
}

export { localJsonCatalogueSource as activeCatalogueSource } from '@/lib/catalogue-sources/local-json'
