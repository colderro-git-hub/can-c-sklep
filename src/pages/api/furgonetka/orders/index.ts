import type { APIRoute } from 'astro';
import { getEnv, json } from '../../../../lib/env';
import { db } from '../../../../lib/supabase';
import { authorized, fromWarsaw, toFurgonetkaOrder } from '../../../../lib/furgonetka';
import { later } from '../../../../lib/background';

export const prerender = false;

// GET /api/furgonetka/orders?datetime=2026-11-02T10:00:00&limit=100
// Furgonetka cyklicznie pobiera zamówienia zmienione po podanej dacie (od najstarszych).
// Przekazujemy tylko zamówienia z nowego sklepu, opłacone lub później (nieopłacone nie trafiają do wysyłki).
export const GET: APIRoute = async ({ request, url, locals }) => {
  const env = await getEnv(locals);
  if (!authorized(request, env)) return json(401, { error: 'Unauthorized' });

  const since = fromWarsaw(url.searchParams.get('datetime') || '') || '2000-01-01T00:00:00Z';
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 100));
  const sources = env.ALLOW_WC_ACTIONS === 'true' ? 'shop,admin,woocommerce' : 'shop,admin';

  try {
    const rows = await db(env).select(
      `orders?select=id,number,created_at,updated_at,paid_at,email,status,total,shipping_cost,shipping_method,shipping_point,shipping_address,billing,customer_note,` +
        `order_items(product_id,name,qty,total,products(ean)),customers(first_name,last_name,phone)` +
        `&source=in.(${sources})&status=in.(paid,packing,on_hold,shipped,completed,cancelled)` +
        `&updated_at=gt.${encodeURIComponent(since)}&order=updated_at.asc&limit=${limit}`,
    );
    // Ślad w historii zamówienia: że Furgonetka je pobrała (raz, przy pierwszym pobraniu)
    if (rows.length) await later(locals, markPulled(env, rows.map((o: any) => o.id)).catch((e) => console.error('Furgonetka pull mark: ' + (e instanceof Error ? e.message : String(e)))));
    return json(200, rows.map((o) => toFurgonetkaOrder(o, env.FURGONETKA_COURIER_SERVICE || 'inpostkurier')));
  } catch (e) {
    console.error('Furgonetka orders: ' + (e instanceof Error ? e.message : String(e)));
    return json(500, { error: 'Server error' });
  }
};

// Zapisuje zdarzenie furgonetka_pull dla zamówień, które jeszcze go nie mają.
async function markPulled(env: any, ids: string[]) {
  const sb = db(env);
  const seen = await sb.select<{ order_id: string }>(
    `order_events?select=order_id&type=eq.furgonetka_pull&order_id=in.(${ids.join(',')})`,
  );
  const had = new Set(seen.map((r) => r.order_id));
  const fresh = ids.filter((id) => !had.has(id));
  if (fresh.length) await sb.insert('order_events', fresh.map((id) => ({ order_id: id, type: 'furgonetka_pull', data: {} })), 'id');
}
