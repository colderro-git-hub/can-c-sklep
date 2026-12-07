// Śledzenie przesyłek InPost (Paczkomat i Kurier InPost).
// Publiczny endpoint ShipX - bez tokenu i bez OAuth:
//   GET https://api-shipx-pl.easypack24.net/v1/tracking/{numer}
// Używamy go, bo cała wysyłka w sklepie idzie InPostem. Gdyby doszedł inny
// przewoźnik, trzeba będzie sięgnąć po REST API Furgonetki (OAuth).
import type { Env } from './env';
import { db } from './supabase';

const SHIPX = 'https://api-shipx-pl.easypack24.net/v1/tracking/';

// Statusy ShipX, które coś dla nas znaczą. Reszta ląduje w historii jako surowy
// tekst - dzięki temu nieznany status widać w panelu zamiast ginąć po cichu.
const DELIVERED = new Set(['delivered']);
const WAITING = new Set(['ready_to_pickup', 'pickup_reminder_sent', 'ready_to_pickup_from_pok', 'ready_to_pickup_from_branch']);
const OUT = new Set(['out_for_delivery', 'out_for_delivery_to_address']);
const TROUBLE = new Set(['returned_to_sender', 'stack_parcel_pickup_time_expired', 'avizo', 'canceled', 'rejected_by_receiver', 'undelivered', 'claimed']);

// Opisy po polsku - trafiają do historii zamówienia jako czytelny tekst.
// Status spoza listy i tak się zapisze, z surowym kodem - żeby nic nie ginęło po cichu.
const LABEL: Record<string, string> = {
  delivered: 'Doręczone',
  ready_to_pickup: 'W paczkomacie - czeka na odbiór',
  ready_to_pickup_from_pok: 'W punkcie odbioru - czeka na odbiór',
  ready_to_pickup_from_branch: 'W oddziale - czeka na odbiór',
  pickup_reminder_sent: 'Przypomnienie o odbiorze wysłane do klienta',
  out_for_delivery: 'U kuriera - dziś doręczenie',
  out_for_delivery_to_address: 'U kuriera - dziś doręczenie',
  returned_to_sender: 'Zwrócone do nadawcy',
  stack_parcel_pickup_time_expired: 'Czas na odbiór minął - paczka wraca',
  avizo: 'Awizo - nieudane doręczenie',
  rejected_by_receiver: 'Odbiorca odmówił przyjęcia',
  undelivered: 'Nie udało się doręczyć',
  canceled: 'Przesyłka anulowana',
  claimed: 'Reklamacja',
};

export type Tracked = { status: string | null; at: string | null };

// Odpytuje ShipX o jedną przesyłkę. Zwraca ostatni status albo null.
export async function trackInpost(tracking: string): Promise<Tracked> {
  const r = await fetch(SHIPX + encodeURIComponent(tracking), { headers: { Accept: 'application/json' } });
  if (!r.ok) return { status: null, at: null };
  const d: any = await r.json().catch(() => null);
  if (!d) return { status: null, at: null };
  const details: any[] = Array.isArray(d.tracking_details) ? d.tracking_details : [];
  const last = details.length ? details[details.length - 1] : null;
  return {
    status: String(d.status || last?.status || '').toLowerCase() || null,
    at: last?.datetime || d.updated_at || null,
  };
}

// Jedno przejście po zamówieniach „Wysłane": sprawdza statusy, oznacza doręczone.
export async function runInpostTracking(env: Env) {
  const sb = db(env);
  // Tylko wysłane, z numerem przesyłki, nadane w ostatnich 60 dniach (starsze i tak
  // domknie zadanie 14-dniowe w bazie).
  const since = new Date(Date.now() - 60 * 864e5).toISOString();
  const rows = await sb.select<any>(
    `orders?select=id,number,tracking_number,carrier,status,shipped_at&status=eq.shipped` +
      `&tracking_number=not.is.null&shipped_at=gt.${encodeURIComponent(since)}&order=shipped_at.asc&limit=200`,
  );
  if (!rows.length) return { checked: 0, delivered: 0, noted: 0 };

  // Zdarzenia już zapisane - żeby nie dublować wpisów przy każdym przebiegu
  const ids = rows.map((o: any) => o.id);
  const seen = await sb.select<{ order_id: string; data: any }>(
    `order_events?select=order_id,data&type=eq.inpost_status&order_id=in.(${ids.join(',')})`,
  ).catch(() => [] as { order_id: string; data: any }[]);
  const had = new Map<string, Set<string>>();
  for (const e of seen) {
    if (!had.has(e.order_id)) had.set(e.order_id, new Set());
    if (e.data?.status) had.get(e.order_id)!.add(String(e.data.status));
  }

  let delivered = 0, noted = 0, checked = 0;
  for (const o of rows) {
    // Tylko InPost - inny przewoźnik ma inne śledzenie
    if (o.carrier && !/inpost/i.test(o.carrier)) continue;
    checked++;
    let t: Tracked;
    try { t = await trackInpost(o.tracking_number); }
    catch (e) { console.error('InPost: ' + (e instanceof Error ? e.message : String(e))); continue; }
    if (!t.status) continue;

    const already = had.get(o.id) || new Set<string>();
    const interesting = DELIVERED.has(t.status) || WAITING.has(t.status) || OUT.has(t.status) || TROUBLE.has(t.status);
    if (interesting && !already.has(t.status)) {
      await sb.insert('order_events', { order_id: o.id, type: 'inpost_status', data: { status: t.status, at: t.at, note: LABEL[t.status] || t.status } }, 'id').catch(() => {});
      noted++;
    }
    if (DELIVERED.has(t.status)) {
      // Data doręczenia z InPostu; gdy jej nie ma albo nie da się sparsować - bieżąca chwila
      const when = t.at && !isNaN(Date.parse(t.at)) ? new Date(t.at).toISOString() : new Date().toISOString();
      await sb.update(`orders?id=eq.${o.id}`, { status: 'completed', delivered_at: when }, 'id');
      await sb.insert('order_events', { order_id: o.id, type: 'status_change', data: { from: 'shipped', to: 'completed', by: 'InPost - doręczone' } }, 'id').catch(() => {});
      delivered++;
    }
  }
  return { checked, delivered, noted };
}
