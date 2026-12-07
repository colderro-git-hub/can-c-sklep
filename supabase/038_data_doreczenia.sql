-- =====================================================================
-- Can-C: data faktycznego doręczenia przesyłki
-- Wypełnia ją automat śledzenia InPost (cron „sledzenie-inpost”).
-- Od niej liczona jest prośba o opinię.
-- Uruchom raz w Supabase: SQL Editor → New query → wklej → Run.
-- =====================================================================
alter table public.orders add column if not exists delivered_at timestamptz;
create index if not exists orders_delivered_idx on public.orders (delivered_at);
