-- 0001_init.sql: tables used by the site's existing Supabase calls.
-- Derived from the code (lib/supabase.js, lib/reviewTokens.js, app/api/*, app/admin/bookings);
-- no live database was inspected. Lines marked "GUESS:" are inferred, not confirmed.
--
-- Access model: Row Level Security is on for every table with NO policies, and the anon and
-- authenticated roles get no table privileges. Only the server key (service_role, which bypasses
-- RLS) can read or write. NOTE: the current code still uses the anon key in several server routes
-- and in the browser, so those calls will fail against this schema until they move to the server key.

-- gen_random_uuid() is built into Postgres 13+ (Supabase), so no extension is needed.

-- ---------------------------------------------------------------------------
-- Shared: keep updated_at current on every UPDATE.
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''  -- fixed search_path (Supabase's linter flags mutable ones)
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- strategy_calls: strategy-call bookings.
-- Written by app/api/get-started (insert, ghl_* updates), app/api/update-booking-status,
-- app/api/update-booking-schedule, and (today) the admin page in the browser.
-- Read by app/api/check-availability, app/api/get-blocked-dates, app/api/update-booking-*,
-- and the admin page (select * order by created_at desc).
-- ---------------------------------------------------------------------------
create table public.strategy_calls (
  id                 uuid primary key default gen_random_uuid(),
  contact_name       text not null,                         -- "First Last", trimmed
  contact_email      text not null,
  contact_phone      text,                                  -- GUESS: nullable; E.164 from formatPhoneNumber(), which may not always return a value
  preferred_date     date not null,                         -- sent and compared as 'YYYY-MM-DD'
  -- GUESS: text, not time. The code compares it as a string ("14:30" === "14:30") and Postgres
  -- would return a time column as "14:30:00". Format check allows HH:MM with optional :SS.
  preferred_time     text not null
                     check (preferred_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$'),
  timezone           text not null default 'America/New_York',
  notes              text,                                  -- the insert always sends a value; nullable for safety (GUESS)
  status             text not null default 'pending'
                     -- GUESS: the four values the admin page shows and filters on; nothing else writes other values,
                     -- but /api/update-booking-status does not validate newStatus, so anything else will now be rejected.
                     check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  duration           integer not null default 30 check (duration > 0),  -- minutes
  ghl_contact_id     text,                                  -- HighLevel contact id, set after insert
  ghl_opportunity_id text,                                  -- HighLevel opportunity id, set after insert
  confirmed_at       timestamptz,                           -- GUESS: the admin page displays it; no code writes it yet
  completed_at       timestamptz,                           -- GUESS: mentioned in an admin-page comment; no code reads or writes it
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()     -- set by update-booking-schedule; the trigger keeps it current
);

create trigger strategy_calls_set_updated_at
  before update on public.strategy_calls
  for each row execute function public.set_updated_at();

-- Availability checks: status in ('pending','confirmed') with preferred_date = / OR-of-dates.
create index strategy_calls_active_date_idx
  on public.strategy_calls (preferred_date)
  where status in ('pending', 'confirmed');

-- Blocked dates: status = X order by created_at desc. Also serves status filters in general.
create index strategy_calls_status_created_idx
  on public.strategy_calls (status, created_at desc);

-- Admin list: order by created_at desc (all rows).
create index strategy_calls_created_idx
  on public.strategy_calls (created_at desc);

-- ---------------------------------------------------------------------------
-- review_tokens: one-time links for client feedback (/reviews/[token]).
-- Written by lib/reviewTokens.js generateReviewToken (called from app/api/get-started and
-- app/api/website-revision) and markTokenUsed (app/api/reviews/feedback). Read by validateReviewToken.
-- ---------------------------------------------------------------------------
create table public.review_tokens (
  id            uuid primary key default gen_random_uuid(),
  token         text not null unique,                       -- 64 hex chars (crypto.randomBytes(32))
  client_name   text,                                       -- GUESS: nullable; website-revision falls back to a placeholder name
  client_email  text,                                       -- GUESS: nullable
  client_phone  text,                                       -- GUESS: nullable
  -- GUESS: text, not uuid. Strategy calls store the strategy_calls.id, website revisions store a
  -- HighLevel opportunity id, so no foreign key is possible as the code stands.
  project_id    text,
  project_type  text
                -- GUESS: the two values the code writes today
                check (project_type in ('strategy-call', 'website-revision')),
  expires_at    timestamptz not null,                       -- code sets now() + 30 days
  used          boolean not null default false,
  used_at       timestamptz,
  created_at    timestamptz not null default now()          -- GUESS: not used by the code; added for auditing
);

-- validateReviewToken: token = X and used = false and expires_at > now(). The unique index on
-- token already serves this lookup, so no extra index.

-- ---------------------------------------------------------------------------
-- review_submissions: negative (1-3 star) feedback, written by app/api/reviews/feedback.
-- Insert only; nothing reads it yet.
-- ---------------------------------------------------------------------------
create table public.review_submissions (
  id                 uuid primary key default gen_random_uuid(),
  -- GUESS: text with no foreign key. For real tokens the code sends review_tokens.id, but for
  -- general feedback it sends a made-up string like "feedback-1734012345678".
  token_id           text,
  rating             smallint not null check (rating between 1 and 5),  -- GUESS: 1-5 scale; this route only accepts 1-3
  feedback           text not null,
  contact_id         text,                                  -- HighLevel contact id
  is_negative        boolean not null default false,        -- GUESS: default; the route always sends true
  is_anonymous       boolean not null default false,
  ghl_opportunity_id text,
  client_name        text not null,
  client_email       text,
  client_phone       text,
  project_type       text,                                  -- 'strategy-call', 'website-revision' or 'general-feedback'; no check (GUESS)
  project_id         text,                                  -- GUESS: text for the same reason as review_tokens.project_id
  created_at         timestamptz not null default now()     -- GUESS: not used by the code; added for reporting
);

-- GUESS: no read queries exist yet; index token_id for joining back to review_tokens later.
create index review_submissions_token_idx on public.review_submissions (token_id);

-- ---------------------------------------------------------------------------
-- Lock down: RLS on, no policies, and no table privileges for the public API roles.
-- service_role bypasses RLS and keeps its privileges.
-- ---------------------------------------------------------------------------
alter table public.strategy_calls     enable row level security;
alter table public.review_tokens      enable row level security;
alter table public.review_submissions enable row level security;

-- Defence in depth on top of RLS (GUESS: Supabase grants these by default on new tables).
revoke all on table public.strategy_calls     from anon, authenticated;
revoke all on table public.review_tokens      from anon, authenticated;
revoke all on table public.review_submissions from anon, authenticated;
