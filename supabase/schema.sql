-- =============================================
-- CLIB - Book Library Schema
-- Run this in Supabase SQL Editor
-- =============================================

-- Books table
create table if not exists books (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  author text not null,
  cover_image_url text,
  purchase_link text,
  genres text[] default '{}',
  tags text[] default '{}',
  status text not null default 'backlog' check (status in ('reading', 'finished', 'backlog', 'dnf')),
  date_finished date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Reviews table
create table if not exists reviews (
  id uuid default gen_random_uuid() primary key,
  book_id uuid not null references books(id) on delete cascade,
  synopsis text,
  body text,
  rating integer not null check (rating >= 1 and rating <= 5),
  spoiler_flag boolean not null default false,
  published_at timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indexes
create index if not exists reviews_book_id_idx on reviews(book_id);
create index if not exists books_status_idx on books(status);
create index if not exists reviews_published_at_idx on reviews(published_at desc);

-- Updated_at trigger function
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists books_updated_at on books;
create trigger books_updated_at
  before update on books
  for each row execute function update_updated_at();

drop trigger if exists reviews_updated_at on reviews;
create trigger reviews_updated_at
  before update on reviews
  for each row execute function update_updated_at();

-- Categories table
create table if not exists categories (
  id uuid default gen_random_uuid() primary key,
  name text not null unique,
  created_at timestamptz default now()
);

-- Add category to books
alter table books add column if not exists category text;

-- Reread tracking
alter table books add column if not exists reread_count integer not null default 0;

-- Recommendations
alter table books add column if not exists is_recommended boolean not null default false;
alter table books add column if not exists recommendation_order integer;

-- Settings table (e.g. reading goal)
create table if not exists settings (
  key text primary key,
  value text not null,
  updated_at timestamptz default now()
);

alter table settings enable row level security;

drop policy if exists "settings_public_read" on settings;
create policy "settings_public_read"
  on settings for select using (true);

drop policy if exists "settings_auth_write" on settings;
create policy "settings_auth_write"
  on settings for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Indexes
create index if not exists books_recommended_idx on books(is_recommended) where is_recommended = true;

-- Category index
create index if not exists books_category_idx on books(category);

-- =============================================
-- Row Level Security
-- Public: read-only
-- Authenticated (you): full access
-- =============================================

alter table books enable row level security;
alter table reviews enable row level security;

-- Books policies
drop policy if exists "books_public_read" on books;
create policy "books_public_read"
  on books for select using (true);

drop policy if exists "books_auth_insert" on books;
create policy "books_auth_insert"
  on books for insert with check (auth.role() = 'authenticated');

drop policy if exists "books_auth_update" on books;
create policy "books_auth_update"
  on books for update using (auth.role() = 'authenticated');

drop policy if exists "books_auth_delete" on books;
create policy "books_auth_delete"
  on books for delete using (auth.role() = 'authenticated');

-- Categories policies
alter table categories enable row level security;

drop policy if exists "categories_public_read" on categories;
create policy "categories_public_read"
  on categories for select using (true);

drop policy if exists "categories_auth_insert" on categories;
create policy "categories_auth_insert"
  on categories for insert with check (auth.role() = 'authenticated');

drop policy if exists "categories_auth_delete" on categories;
create policy "categories_auth_delete"
  on categories for delete using (auth.role() = 'authenticated');

-- Reviews policies
drop policy if exists "reviews_public_read" on reviews;
create policy "reviews_public_read"
  on reviews for select using (true);

drop policy if exists "reviews_auth_insert" on reviews;
create policy "reviews_auth_insert"
  on reviews for insert with check (auth.role() = 'authenticated');

drop policy if exists "reviews_auth_update" on reviews;
create policy "reviews_auth_update"
  on reviews for update using (auth.role() = 'authenticated');

drop policy if exists "reviews_auth_delete" on reviews;
create policy "reviews_auth_delete"
  on reviews for delete using (auth.role() = 'authenticated');
