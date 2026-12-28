import type { APIRoute } from 'astro';
import { WOO_ORIGIN } from '../../lib/commerce/woocommerce';

const headers = { 'Cache-Control': 'no-store' };

function fail(status: number, error: string) {
  return Response.json({ ok: false, error }, { status, headers });
}

/**
 * Contact form endpoint (same origin as blessedhome.us).
 * Validates the message and forwards it to the WordPress mu-plugin endpoint
 * (/wp-json/bh/v1/contact), which stores it and emails the shop admin.
 */
export const POST: APIRoute = async ({ request, url }) => {
  if (request.headers.get('origin') !== url.origin) return fail(403, 'forbidden');

  const contentType = request.headers.get('content-type') ?? '';
  let data: Record<string, unknown>;
  try {
    if (contentType.includes('application/json')) {
      data = await request.json() as Record<string, unknown>;
    } else if (contentType.includes('form')) {
      data = Object.fromEntries((await request.formData()).entries());
    } else {
      return fail(415, 'unsupported');
    }
  } catch {
    return fail(400, 'invalid');
  }
  if (!data || typeof data !== 'object') return fail(400, 'invalid');

  const name = String(data.name ?? '').trim();
  const email = String(data.email ?? '').trim();
  const message = String(data.message ?? '').trim();
  const website = String(data.website ?? '').trim();
  const locale = data.locale === 'en' ? 'en' : 'es';

  // Honeypot: bots fill the hidden "website" field; pretend everything went fine.
  if (website !== '') return Response.json({ ok: true }, { headers });
  if (!name || name.length > 100 || email.length > 160 || !/^\S+@\S+\.\S+$/.test(email) || !message || message.length > 3000) {
    return fail(400, 'invalid');
  }

  try {
    const response = await fetch(`${WOO_ORIGIN}/wp-json/bh/v1/contact`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message, locale }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return fail(response.status === 429 ? 429 : 502, 'unavailable');
    return Response.json({ ok: true }, { headers });
  } catch {
    return fail(502, 'unavailable');
  }
};
