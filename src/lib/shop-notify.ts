// Powiadomienie sklepu o nowym zamówieniu (HTML): po opłaceniu oraz od razu po złożeniu zamówienia na przelew.
import type { Env } from './env';
import type { db as dbFn } from './supabase';
import { sendMail } from './mail';
import { getSite } from './site-settings';
import { shopOrderHtml, htmlToText } from './email-templates';

type Sb = ReturnType<typeof dbFn>;
const zl = (g: number) => new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' }).format(g / 100);

export async function sendShopOrderMail(env: Env, sb: Sb, orderId: string, status: 'paid' | 'bank', origin: string) {
  if (!env.CONTACT_TO) return;
  const [o] = await sb.select<any>(`orders?select=id,number,email,total,discount,shipping_method,shipping_point,shipping_address,billing,wants_invoice,customer_note,payment_provider,lang,order_items(name,qty,total)&id=eq.${orderId}`);
  if (!o) return;
  const a = o.shipping_address || {};
  const b = o.billing || {};
  const delivery = o.shipping_method === 'inpost_locker'
    ? `Paczkomat InPost ${o.shipping_point || ''}${a.point_name ? ` (${a.point_name})` : ''}`
    : `Kurier: ${[a.street, `${a.postcode || ''} ${a.city || ''}`.trim()].filter(Boolean).join(', ')}`;
  const payment = o.payment_provider === 'bank_transfer' ? 'Przelew bankowy' : 'Przelewy24 / BLIK';
  const invoice = o.wants_invoice ? [b.company, b.nip ? `NIP ${b.nip}` : '', [b.street, `${b.postcode || ''} ${b.city || ''}`.trim()].filter(Boolean).join(', ')].filter(Boolean).join(' · ') : null;
  const html = shopOrderHtml({
    site: await getSite(env), origin, lang: o.lang === 'en' ? 'en' : 'pl',
    id: o.id, number: o.number, status, total: o.total, items: o.order_items || [], discount: o.discount || 0,
    name: a.name || o.email, email: o.email, phone: a.phone || '', delivery, payment, invoice, note: o.customer_note || null,
  });
  await sendMail(env, {
    to: env.CONTACT_TO.split(',').map((s) => s.trim()),
    subject: status === 'paid'
      ? `[can-c.pl] Opłacone zamówienie nr ${o.number} - ${zl(o.total)}`
      : `[can-c.pl] Nowe zamówienie nr ${o.number} na przelew - ${zl(o.total)}`,
    html,
    text: htmlToText(html),
    replyTo: o.email,
  });
}
