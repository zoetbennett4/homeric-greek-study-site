begin;

create schema burrow_private;
revoke all on schema burrow_private from public;
grant usage on schema burrow_private to authenticated;

create table public.burrow_books (
  user_id uuid not null default auth.uid(),
  id uuid not null default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 1000),
  author text not null default '',
  author_sort text not null default '',
  genre text not null default '',
  language text not null default '',
  publication text not null default '',
  location text not null default '',
  status text not null default 'unread' check (status in ('unread', 'reading', 'hold', 'read')),
  collection text not null default 'owned' check (collection in ('owned', 'wishlist', 'reading_list')),
  queued boolean not null default false,
  pages integer check (pages > 0),
  current_page integer check (current_page >= 0 and (pages is null or current_page <= pages)),
  finished_on date,
  notes text not null default '',
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.burrow_books enable row level security;
revoke all on table public.burrow_books from public, anon, authenticated;
grant select, insert, update, delete on table public.burrow_books to authenticated;
create policy "Owners manage their books" on public.burrow_books
  for all to authenticated
  using (user_id = (select auth.uid()) and (select auth.jwt()->>'is_anonymous') is distinct from 'true')
  with check (user_id = (select auth.uid()) and (select auth.jwt()->>'is_anonymous') is distinct from 'true');

create function burrow_private.bump_book_version()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.version := old.version + 1;
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;
revoke all on function burrow_private.bump_book_version() from public, anon, authenticated;
create trigger bump_burrow_book_version before update on public.burrow_books
  for each row execute function burrow_private.bump_book_version();

create table burrow_private.imports (
  code_hash bytea primary key,
  books jsonb not null check (jsonb_typeof(books) = 'array')
);
alter table burrow_private.imports enable row level security;
revoke all on table burrow_private.imports from public, anon, authenticated;

-- This function consumes a random one-time code and imports into the caller's own account.
create function burrow_private.claim_library(claim_code text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  incoming jsonb;
  imported integer;
begin
  if owner_id is null or auth.jwt()->>'is_anonymous' = 'true' then
    raise exception 'Sign in to import your library.';
  end if;
  if claim_code is null or length(claim_code) <> 32 then
    raise exception 'This import code is invalid or has already been used.';
  end if;

  delete from burrow_private.imports
  where code_hash = pg_catalog.sha256(pg_catalog.convert_to(pg_catalog.lower(claim_code), 'UTF8'))
  returning books into incoming;

  if incoming is null then
    raise exception 'This import code is invalid or has already been used.';
  end if;

  insert into public.burrow_books (
    user_id, title, author, author_sort, genre, language, publication,
    location, status, collection, queued
  )
  select owner_id, b.title, b.author, b.author_sort, b.genre, b.language,
         b.publication, b.location, b.status, b.collection, b.queued
  from pg_catalog.jsonb_to_recordset(incoming) as b (
    title text, author text, author_sort text, genre text, language text,
    publication text, location text, status text, collection text, queued boolean
  );

  get diagnostics imported = row_count;
  return imported;
end;
$$;
revoke all on function burrow_private.claim_library(text) from public, anon, authenticated;
grant execute on function burrow_private.claim_library(text) to authenticated;

create function public.burrow_claim_library(claim_code text)
returns integer
language sql
security invoker
set search_path = ''
as $$
  select burrow_private.claim_library(claim_code);
$$;
revoke all on function public.burrow_claim_library(text) from public, anon, authenticated;
grant execute on function public.burrow_claim_library(text) to authenticated;

commit;
