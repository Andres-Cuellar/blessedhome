import { WOO_ORIGIN } from './woocommerce';

/**
 * Cross-sells configured in WooCommerce (Product → Linked products → Cross-sells).
 *
 * The public Store API does not expose cross-sell IDs on the product endpoint, but the cart
 * endpoint returns the cross-sell products for everything in the cart. We use a throwaway,
 * server-side Cart-Token session (no cookies, no API keys) to read them and cache the IDs.
 */

const CACHE_TTL_MS = 5 * 60_000;
const cache = new Map<number, { expiresAt: number; ids: number[] }>();

interface CartResponse {
  cross_sells?: { id?: number }[];
}

async function readCrossSells(origin: string, productId: number): Promise<number[] | undefined> {
  const base = `${origin}/wp-json/wc/store/v1`;
  const cartResponse = await fetch(`${base}/cart`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(6000),
  });
  if (!cartResponse.ok) return undefined;
  const token = cartResponse.headers.get('Cart-Token');
  if (!token) return undefined;

  const addResponse = await fetch(`${base}/cart/add-item`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'Cart-Token': token },
    body: JSON.stringify({ id: productId, quantity: 1 }),
    signal: AbortSignal.timeout(8000),
  });
  if (!addResponse.ok) return undefined;
  const cart = await addResponse.json() as CartResponse;
  if (!Array.isArray(cart.cross_sells)) return undefined;
  return cart.cross_sells
    .map((item) => Number(item?.id))
    .filter((id) => Number.isSafeInteger(id) && id > 0);
}

/** Cross-sell product IDs configured for a product in WooCommerce. Returns [] when unavailable. */
export async function getCrossSellIds(productId: number, origin = WOO_ORIGIN): Promise<number[]> {
  const cached = cache.get(productId);
  if (cached && cached.expiresAt > Date.now()) return cached.ids;
  try {
    const ids = await readCrossSells(origin, productId);
    if (ids === undefined) return cached?.ids ?? [];
    cache.set(productId, { expiresAt: Date.now() + CACHE_TTL_MS, ids });
    return ids;
  } catch {
    return cached?.ids ?? [];
  }
}

/** Map of `productId → cross-sell IDs` for the whole catalogue (used by the on-site bag). */
export async function getCrossSellMap(productIds: readonly number[], origin = WOO_ORIGIN) {
  const entries = await Promise.all(productIds.map(async (id) => [String(id), await getCrossSellIds(id, origin)] as const));
  return Object.fromEntries(entries);
}
