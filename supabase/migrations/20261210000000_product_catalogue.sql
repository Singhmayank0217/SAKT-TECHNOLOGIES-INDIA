-- Product catalogue schema used by lib/catalogue.ts.
-- Safe to run on an empty project or on an existing one: tables are created only if missing,
-- and the columns added by the SAKT catalogue migration are added with IF NOT EXISTS.

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category_id uuid references public.categories(id) on delete set null,
  short_description text,
  description text,
  applications text[],
  trade_information jsonb,
  featured boolean not null default false,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Fields extracted from the original SAKT website
alter table public.categories add column if not exists original_url text;
alter table public.categories add column if not exists seo_title text;
alter table public.categories add column if not exists seo_description text;
alter table public.categories add column if not exists full_description text;

alter table public.products add column if not exists specifications jsonb not null default '[]'::jsonb;
alter table public.products add column if not exists faqs jsonb not null default '[]'::jsonb;
alter table public.products add column if not exists seo_title text;
alter table public.products add column if not exists seo_description text;
alter table public.products add column if not exists original_url text;
alter table public.products add column if not exists original_product_id text;
alter table public.products add column if not exists price jsonb;

alter table public.product_images add column if not exists source_url text;

create index if not exists products_category_id_idx on public.products(category_id);
create index if not exists product_images_product_id_idx on public.product_images(product_id);
create unique index if not exists product_images_product_url_idx on public.product_images(product_id, image_url);

-- Public read access to published catalogue rows only (writes happen with the service role).
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;

drop policy if exists "Published categories are public" on public.categories;
create policy "Published categories are public" on public.categories for select using (status = 'published');

drop policy if exists "Published products are public" on public.products;
create policy "Published products are public" on public.products for select using (status = 'published');

drop policy if exists "Images of published products are public" on public.product_images;
create policy "Images of published products are public" on public.product_images for select
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));
