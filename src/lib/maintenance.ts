// Przerwa techniczna: przełącznik w Ustawieniach sklepu (settings.site.maintenance = 'true').
// Admin może oglądać sklep mimo przerwy - podpisane ciasteczko ustawiane z panelu (tylko jego przeglądarka).
import type { Env } from './env';

export const BYPASS_COOKIE = 'canc_bypass';
// Te adresy działają także w czasie przerwy: panel, płatności (powiadomienia P24), cron, Furgonetka, poczta, pliki
export const MAINTENANCE_ALLOW = /^\/(admin|api\/admin|api\/p24|api\/cron|api\/furgonetka|api\/poczta|api\/wypisz|_astro|_image|_server-islands|favicon|img|przerwa-techniczna|robots\.txt)(\/|$|\.|\?)/;

export async function bypassToken(env: Env) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.CRON_SECRET || 'no-secret'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('maintenance-bypass'));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}
export const bypassCookie = async (env: Env, on: boolean) =>
  `${BYPASS_COOKIE}=${on ? await bypassToken(env) : ''}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${on ? 60 * 60 * 12 : 0}`;
