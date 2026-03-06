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

create trigger books_updated_at
  before update on books
  for each row execute function update_updated_at();

create trigger reviews_updated_at
  before update on reviews
  for each row execute function update_updated_at();

-- =============================================
-- Row Level Security
-- Public: read-only
-- Authenticated (you): full access
-- =============================================

alter table books enable row level security;
alter table reviews enable row level security;

-- Books policies
create policy "books_public_read"
  on books for select using (true);

create policy "books_auth_insert"
  on books for insert with check (auth.role() = 'authenticated');

create policy "books_auth_update"
  on books for update using (auth.role() = 'authenticated');

create policy "books_auth_delete"
  on books for delete using (auth.role() = 'authenticated');

-- Reviews policies
create policy "reviews_public_read"
  on reviews for select using (true);

create policy "reviews_auth_insert"
  on reviews for insert with check (auth.role() = 'authenticated');

create policy "reviews_auth_update"
  on reviews for update using (auth.role() = 'authenticated');

create policy "reviews_auth_delete"
  on reviews for delete using (auth.role() = 'authenticated');
