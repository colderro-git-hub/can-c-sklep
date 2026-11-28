-- Język zamówienia (strona, z której je złożono): maile do klienta, bramka Przelewy24, strona podziękowania.
alter table public.orders add column if not exists lang text not null default 'pl';
alter table public.orders drop constraint if exists orders_lang_check;
alter table public.orders add constraint orders_lang_check check (lang in ('pl', 'en'));
