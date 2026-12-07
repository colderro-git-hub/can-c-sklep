// Przekierowania ze starych adresów (np. WordPress) i dziennik błędów 404 - panel: SEO → Przekierowania.
// Pliki statyczne Cloudflare serwuje bez udziału tego kodu, więc nie spowalnia to zwykłych stron.
import { defineMiddleware } from 'astro:middleware';
import type { APIContext, MiddlewareNext } from 'astro';
import { getEnv } from './lib/env';
import { matchRedirect, targetUrl, isProbe, logNotFound, countRedirectHit } from './lib/redirects';
import { later } from './lib/background';
import { typoResponse } from './lib/typography';
import { installErrorHook, queueError, flushErrors } from './lib/alerts';
import { enToPl } from './lib/i18n';
import { errorEn } from './i18n/errors';
import { getSite } from './lib/site-settings';
import { MAINTENANCE_ALLOW, BYPASS_COOKIE, bypassToken } from './lib/maintenance';

// Każde console.error trafia do dziennika błędów; krytyczne - na e-mail (lib/alerts.ts)
installErrorHook();

const SKIP = /^\/(api|admin|_astro|_image|_server-islands|favicon|img)(\/|$|\.ico$)/;

// Typografia (twarde spacje po spójnikach, wyrazy z łącznikiem w jednym wierszu) dla wszystkich stron sklepu -
// SSR przy każdym żądaniu, statycznych raz przy budowaniu. Panel admina i API bez zmian.
const NO_TYPO = /^\/(api|admin)(\/|$)/;

export const onRequest = defineMiddleware(async (context, next) => {
  let res: Response;
  try { res = await route(context, next); }
  catch (e) { queueError('HTTP 500', `${context.request.method} ${context.url.pathname}: ${e instanceof Error ? e.message : String(e)}`); await scheduleFlush(context); throw e; }
  // 503 z przerwy technicznej to nie awaria - bez wpisu w dzienniku błędów i alertu
  if (res.status >= 500 && res.headers.get('X-Maintenance') !== '1') queueError(`HTTP ${res.status}`, `${context.request.method} ${context.url.pathname}`);
  await scheduleFlush(context);
  // API wywołane ze strony angielskiej (Referer /en/...): komunikaty błędów po angielsku
  if (context.url.pathname.startsWith('/api/') && !context.url.pathname.startsWith('/api/admin/')) {
    const ref = context.request.headers.get('referer') || '';
    if (/^https?:\/\/[^/]+\/en(\/|$)/.test(ref) && (res.headers.get('content-type') || '').includes('application/json')) {
      try {
        const body = await res.clone().json();
        if (body && typeof body === 'object' && (typeof body.error === 'string' || typeof body.message === 'string')) {
          if (typeof body.error === 'string') body.error = errorEn(body.error);
          if (typeof body.message === 'string') body.message = errorEn(body.message);
          const h = new Headers(res.headers); h.delete('content-length');
          res = new Response(JSON.stringify(body), { status: res.status, headers: h });
        }
      } catch { /* nie JSON - bez zmian */ }
    }
  }
  if (NO_TYPO.test(context.url.pathname)) return res;
  try { return await typoResponse(res); }
  catch (e) { console.error('Typografia: ' + (e instanceof Error ? e.message : String(e))); return res; }
});

// Zapis błędów z tego (i wcześniejszych) żądań po wysłaniu odpowiedzi - nie spowalnia strony
async function scheduleFlush(context: APIContext) {
  if (context.isPrerendered) return;
  try {
    const env = await getEnv(context.locals);
    if (env.SUPABASE_URL) await later(context.locals, flushErrors(env, context.url.origin));
  } catch { /* brak środowiska (build) */ }
}

async function route(context: APIContext, next: MiddlewareNext): Promise<Response> {
  if (context.isPrerendered) return next();
  const { pathname, search } = context.url;

  // Przerwa techniczna (Ustawienia sklepu): każda strona sklepu = /przerwa-techniczna z kodem 503
  const gate = await maintenanceGate(context, next);
  if (gate) return gate;

  // Wersja angielska: /en/... → ta sama strona polska z locals.lang = 'en' (adres w przeglądarce zostaje angielski)
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    if (pathname === '/en') return new Response(null, { status: 301, headers: { Location: '/en/' } });
    const pl = enToPl(pathname);
    (context.locals as any).lang = 'en';
    (context.locals as any).enPath = pathname;
    return next(pl ? `${pl}${search}` : '/404');
  }
  const method = context.request.method;
  if (SKIP.test(pathname) || (method !== 'GET' && method !== 'HEAD')) return next();

  let env: Awaited<ReturnType<typeof getEnv>> | null = null;
  try { env = await getEnv(context.locals); } catch { /* brak środowiska */ }
  if (!env?.SUPABASE_URL) return next();

  const hit = await matchRedirect(env, pathname, search);
  if (hit) {
    const location = targetUrl(hit.r.to_url, search, hit.keepQuery);
    // Ochrona przed pętlą: cel prowadzi z powrotem na ten sam adres
    if (new URL(location, context.url).href !== context.url.href) {
      await later(context.locals, countRedirectHit(env, hit.r.id));
      return new Response(null, { status: hit.r.code, headers: { Location: location, 'Cache-Control': 'public, max-age=300' } });
    }
  }

  const res = await next();
  if (res.status === 404 && method === 'GET' && !isProbe(pathname)) {
    const ref = context.request.headers.get('referer');
    await later(context.locals, logNotFound(env, pathname + search, ref, context.request.headers.get('user-agent')));
  }
  return res;
}

// Przerwa techniczna: zwraca odpowiedź zastępczą albo null (sklep działa normalnie)
async function maintenanceGate(context: APIContext, next: MiddlewareNext): Promise<Response | null> {
  const { pathname } = context.url;
  if (MAINTENANCE_ALLOW.test(pathname)) return null;
  let env: Awaited<ReturnType<typeof getEnv>> | null = null;
  try { env = await getEnv(context.locals); } catch { return null; }
  if (!env?.SUPABASE_URL) return null;
  const site = await getSite(env).catch(() => null);
  if ((site as any)?.maintenance !== 'true') return null;
  // Podgląd dla admina (ciasteczko z panelu)
  const ck = context.cookies.get(BYPASS_COOKIE)?.value;
  if (ck && ck === (await bypassToken(env))) return null;
  const en = pathname === '/en' || pathname.startsWith('/en/');
  if (pathname.startsWith('/api/')) {
    const ref = context.request.headers.get('referer') || '';
    const isEn = /^https?:\/\/[^/]+\/en(\/|$)/.test(ref);
    return new Response(JSON.stringify({ error: isEn ? 'The shop is temporarily closed for maintenance. Please try again shortly.' : 'Sklep ma przerwę techniczną. Spróbuj ponownie za chwilę.' }), {
      status: 503, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Retry-After': '1800', 'Cache-Control': 'no-store', 'X-Maintenance': '1' },
    });
  }
  if (en) (context.locals as any).lang = 'en';
  const res = await next('/przerwa-techniczna/');
  const h = new Headers(res.headers);
  h.set('Retry-After', '1800'); h.set('Cache-Control', 'no-store'); h.set('X-Robots-Tag', 'noindex'); h.set('X-Maintenance', '1');
  return new Response(res.body, { status: 503, headers: h });
}
