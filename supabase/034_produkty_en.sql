-- Wersja angielska produktów: tłumaczenia w jednej kolumnie (pusta wartość = tekst polski).
-- i18n = { "en": { name, subtitle, short_description, description, how_to_use, highlights[], tags[], seo_title, seo_description } }
alter table public.products add column if not exists i18n jsonb not null default '{}'::jsonb;
