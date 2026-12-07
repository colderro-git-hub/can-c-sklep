-- =====================================================================
-- Can-C: śledzenie przesyłek InPost - co godzinę o :40
-- Sprawdza statusy paczek dla zamówień „Wysłane", oznacza doręczone
-- jako „Zrealizowane" i zapisuje w historii moment włożenia do paczkomatu.
--
-- PRZED URUCHOMIENIEM podmień ADRES_SKLEPU i TWOJ_CRON_SECRET.
-- Uruchom raz w Supabase: SQL Editor → New query → wklej → Run.
-- =====================================================================
create extension if not exists pg_net;

select cron.schedule(
  'sledzenie-inpost',
  '40 * * * *',
  $job$
    select net.http_post(
      url := 'https://ADRES_SKLEPU/api/cron/przesylki',
      headers := jsonb_build_object('Authorization', 'Bearer TWOJ_CRON_SECRET', 'Content-Type', 'application/json'),
      body := '{}'::jsonb
    );
  $job$
);
