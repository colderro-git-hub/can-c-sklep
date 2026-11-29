import type { APIRoute } from 'astro';
import { getEnv } from '../lib/env';
import { getCatalog } from '../lib/catalog';
import { getSeo } from '../lib/seo';
import { getSite } from '../lib/site-settings';
import { plToEn } from '../lib/i18n';

export const prerender = false;

// Mapa strony dla Google: strony informacyjne + produkty z bazy (z datą zmiany i zdjęciami)
const PAGES = ['/', '/sklep/', '/stosowanie/', '/faq/', '/kontakt/', '/o-nas/', '/formy-dostawy/', '/formy-platnosci/', '/odstapienie-od-umowy/', '/regulamin/', '/polityka-prywatnosci/'];
const x = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!);

export const GET: APIRoute = async ({ locals, url }) => {
  const origin = url.origin;
  let products: Awaited<ReturnType<typeof getCatalog>> = [];
  let pages = PAGES;
  let en = false; // wersja angielska włączona w Ustawieniach (adresy /en/ + hreflang)
  try {
    const env = await getEnv(locals);
    products = await getCatalog(env);
    // Strony oznaczone w panelu jako „Nie indeksuj” nie trafiają do mapy (spójny sygnał dla Google)
    const seo = await getSeo(env);
    pages = PAGES.filter((p) => !seo.pages[p]?.noindex);
    en = (await getSite(env) as any).enIndexable === 'true';
  } catch (e) { console.error('Sitemap: ' + (e instanceof Error ? e.message : String(e))); }
  // Odpowiedniki językowe strony (hreflang w mapie strony)
  const alt = (pl: string) => `<xhtml:link rel="alternate" hreflang="pl" href="${x(origin + pl)}"/><xhtml:link rel="alternate" hreflang="en" href="${x(origin + plToEn(pl))}"/><xhtml:link rel="alternate" hreflang="x-default" href="${x(origin + pl)}"/>`;
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...pages.flatMap((p) => (en ? [p, plToEn(p)] : [p]).map((loc) => `  <url><loc>${x(origin + loc)}</loc>${en ? alt(p) : ''}</url>`)),
    ...products.flatMap((p) => (en ? [`/produkt/${p.id}/`, `/en/product/${p.id}/`] : [`/produkt/${p.id}/`]).map((loc) => [
      '  <url>',
      `    <loc>${x(origin + loc)}</loc>`,
      en ? alt(`/produkt/${p.id}/`) : '',
      p.updated_at ? `    <lastmod>${p.updated_at.slice(0, 10)}</lastmod>` : '',
      ...p.images.slice(0, 10).map((i) => `    <image:image><image:loc>${x(i.url)}</image:loc></image:image>`),
      '  </url>',
    ].filter(Boolean).join('\n'))),
    '</urlset>',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
};
