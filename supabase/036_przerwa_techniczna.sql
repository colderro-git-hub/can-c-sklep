-- Przerwa techniczna: treść strony (PL i EN) edytowana w /admin → Strony → Przerwa techniczna.
-- Przerwę włączasz w /admin → Ustawienia sklepu.
insert into public.page_content (key, page, section, sort_order, data) values
('maintenance.main', 'maintenance', 'main', 0, '{
  "badge": "Przerwa techniczna",
  "h1": "Wracamy | za chwilę",
  "lead": "Pracujemy nad sklepem, żeby działał jeszcze lepiej. Zajrzyj do nas za chwilę - Twój koszyk na Ciebie poczeka.",
  "contact_label": "W pilnych sprawach napisz do nas:"
}'::jsonb),
('maintenance.main@en', 'maintenance', 'main@en', 0, '{
  "badge": "Maintenance break",
  "h1": "We will be | back shortly",
  "lead": "We are working on the shop to make it even better. Please come back in a moment - your cart will wait for you.",
  "contact_label": "For urgent matters, write to us:"
}'::jsonb)
on conflict (key) do nothing;
