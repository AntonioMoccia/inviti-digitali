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
