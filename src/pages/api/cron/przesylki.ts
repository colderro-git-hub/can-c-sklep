import type { APIRoute } from 'astro';
import { getEnv, json } from '../../../lib/env';
import { runInpostTracking } from '../../../lib/inpost-tracking';

export const prerender = false;

// Wywoływane co godzinę przez Supabase pg_cron (pg_net) z nagłówkiem Authorization: Bearer CRON_SECRET.
// Sprawdza w InPoście statusy przesyłek dla zamówień „Wysłane" i domyka doręczone.
export const POST: APIRoute = async ({ request, locals }) => {
  const env = await getEnv(locals);
  const secret = env.CRON_SECRET || '';
  const got = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (secret.length < 24 || got !== secret) return json(401, { error: 'Unauthorized' });
  try {
    return json(200, await runInpostTracking(env));
  } catch (e) {
    console.error('InPost śledzenie: ' + (e instanceof Error ? e.message : String(e)));
    return json(500, { error: 'Server error' });
  }
};
