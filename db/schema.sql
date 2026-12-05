create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  name          text not null,
  password_hash text not null,
  created_at    timestamptz not null default now()
);

create table if not exists sessions (
  token_hash text primary key,
  user_id    uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null
);

create table if not exists invites (
  slug            text primary key,
  theme           text not null check (theme in ('sipario', 'busta', 'glitter')),
  first_name      text not null,
  event_at        timestamptz not null,
  venue_name      text not null,
  venue_address   text not null,
  maps_query      text not null,
  dress_code      text,
  rsvp_deadline   date not null,
  whatsapp        text not null,
  accent          text,
  extra           jsonb not null default '{}'::jsonb,
  password_hash   text,
  expires_at      date,
  created_at      timestamptz not null default now()
);

-- Aggiunte per gli account: proprietario, stato di pubblicazione e tipo di evento.
alter table invites add column if not exists owner_id uuid references users(id) on delete cascade;
alter table invites add column if not exists status text not null default 'draft';
alter table invites add column if not exists event_type text not null default 'diciottesimo';
create index if not exists invites_owner_idx on invites(owner_id);
