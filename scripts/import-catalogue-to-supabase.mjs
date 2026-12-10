#!/usr/bin/env node
/**
 * Imports data/categories.json and data/products.json into Supabase.
 *
 *   node --env-file=.env.local scripts/import-catalogue-to-supabase.mjs --dry-run
 *   node --env-file=.env.local scripts/import-catalogue-to-supabase.mjs
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY.
 * The service-role key is read only by this script on your machine/CI. Never prefix it with NEXT_PUBLIC_.
 *
 * Idempotent: rows are matched by slug, so re-running updates instead of duplicating, and the IDs of
 * rows that already exist in the database are preserved. Apply supabase/migrations first.
 */
import { readFile } from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'

const dryRun = process.argv.includes('--dry-run')
const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const readJson = async (path) => JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), 'utf8'))
const categories = await readJson('data/categories.json')
const products = await readJson('data/products.json')

console.log(`Loaded ${categories.length} categories and ${products.length} products from data/.`)
const imageCount = products.reduce((sum, product) => sum + product.images.length, 0)
console.log(`${imageCount} product images (served from /public/products).`)

if (dryRun) {
  console.log('Dry run: nothing written.')
  process.exit(0)
}
if (!url || !serviceKey) {
  console.error('Missing SUPABASE_URL/NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.')
  process.exit(1)
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } })
const fail = (step, error) => { console.error(`${step} failed:`, error.message); process.exit(1) }

async function existingIds(table) {
  const { data, error } = await supabase.from(table).select('id,slug')
  if (error) fail(`Reading ${table}`, error)
  return new Map(data.map((row) => [row.slug, row.id]))
}

// Categories
const categoryIds = await existingIds('categories')
const categoryRows = categories.map((category) => ({
  id: categoryIds.get(category.slug) ?? category.id,
  name: category.name,
  slug: category.slug,
  description: category.description,
  full_description: category.fullDescription,
  image_url: category.image_url,
  sort_order: category.sort_order,
  status: category.status,
  original_url: category.originalUrl,
  seo_title: category.seo.title,
  seo_description: category.seo.description,
}))
const { error: categoryError } = await supabase.from('categories').upsert(categoryRows, { onConflict: 'slug' })
if (categoryError) fail('Category upsert', categoryError)
const categoryIdBySlug = new Map(categoryRows.map((row) => [row.slug, row.id]))

// Products
const productIds = await existingIds('products')
const productRows = products.map((product) => ({
  id: productIds.get(product.slug) ?? product.id,
  name: product.name,
  slug: product.slug,
  category_id: categoryIdBySlug.get(product.categorySlug) ?? null,
  short_description: product.shortDescription,
  description: product.description,
  applications: product.applications,
  trade_information: product.tradeInformation,
  featured: product.featured,
  sort_order: product.sort_order,
  status: product.status,
  specifications: product.specifications,
  faqs: product.faqs,
  seo_title: product.seo.title,
  seo_description: product.seo.description,
  original_url: product.originalUrl,
  original_product_id: product.originalProductId,
  price: product.price,
}))
const { error: productError } = await supabase.from('products').upsert(productRows, { onConflict: 'slug' })
if (productError) fail('Product upsert', productError)

// Images: replace each imported product's image set so re-runs never duplicate.
const productIdBySlug = new Map(productRows.map((row) => [row.slug, row.id]))
const importedIds = [...productIdBySlug.values()]
const { error: deleteError } = await supabase.from('product_images').delete().in('product_id', importedIds)
if (deleteError) fail('Clearing product images', deleteError)
const imageRows = products.flatMap((product) => product.images.map((image) => ({
  product_id: productIdBySlug.get(product.slug),
  image_url: image.image_url,
  alt_text: image.alt_text,
  sort_order: image.sort_order,
  source_url: image.source_url,
})))
const { error: imageError } = await supabase.from('product_images').insert(imageRows)
if (imageError) fail('Image insert', imageError)

// Verify
const count = async (table, filter) => {
  let query = supabase.from(table).select('id', { count: 'exact', head: true })
  if (filter) query = filter(query)
  const { count: total, error } = await query
  if (error) fail(`Counting ${table}`, error)
  return total
}
const [catTotal, prodTotal, imgTotal] = await Promise.all([
  count('categories', (q) => q.in('slug', categoryRows.map((row) => row.slug))),
  count('products', (q) => q.in('slug', productRows.map((row) => row.slug))),
  count('product_images', (q) => q.in('product_id', importedIds)),
])
console.log(`Verified in Supabase: ${catTotal}/${categoryRows.length} categories, ${prodTotal}/${productRows.length} products, ${imgTotal}/${imageRows.length} images.`)
if (catTotal !== categoryRows.length || prodTotal !== productRows.length || imgTotal !== imageRows.length) process.exit(1)
