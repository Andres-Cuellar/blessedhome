import type { LiveInfo, Product } from '../../data/products';

/** Public origin of the WordPress + WooCommerce shop. */
export const WOO_ORIGIN = (import.meta.env.WOO_ORIGIN || 'https://shop.blessedhome.us').replace(/\/+$/, '');

const triggerOverride = Number(import.meta.env.WOO_CART_TRIGGER);
/** Optional explicit ID of the WooCommerce grouped product used to move the bag into the shop cart. */
export const WOO_CART_TRIGGER = Number.isSafeInteger(triggerOverride) && triggerOverride > 0 ? triggerOverride : undefined;

interface StoreProduct {
  id: number;
  name: string;
  slug: string;
  sku: string;
  type: string;
  description: string;
  short_description: string;
  on_sale: boolean;
  is_in_stock: boolean;
  is_purchasable: boolean;
  images?: { src?: string; alt?: string }[];
  prices?: {
    price?: string;
    regular_price?: string;
    currency_code?: string;
    currency_minor_unit?: number;
  };
}

export interface CatalogResult {
  products: readonly Product[];
  /** WooCommerce grouped product ID that triggers the multi-item add-to-cart handoff to the shop. */
  cartTriggerId?: number;
  /** False when WooCommerce could not be read and the editorial fallback was returned. */
  live: boolean;
}

function readLive(product: StoreProduct): LiveInfo | undefined {
  const prices = product.prices;
  if (typeof product.id !== 'number' || typeof product.is_in_stock !== 'boolean') return undefined;
  if (prices?.currency_code !== 'USD' || prices.currency_minor_unit !== 2) return undefined;
  if (typeof prices.price !== 'string' || !/^\d+$/.test(prices.price)) return undefined;

  const minorUnits = Number(prices.price);
  if (!Number.isSafeInteger(minorUnits)) return undefined;
  const regularUnits = typeof prices.regular_price === 'string' && /^\d+$/.test(prices.regular_price)
    ? Number(prices.regular_price)
    : minorUnits;
  const regular = Number.isSafeInteger(regularUnits) ? regularUnits : minorUnits;

  return {
    price: minorUnits / 100,
    regularPrice: regular / 100,
    onSale: product.on_sale === true || minorUnits < regular,
    inStock: product.is_in_stock,
    purchasable: product.is_purchasable === true && product.type === 'simple',
  };
}

const entities: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#039': "'", '#8217': '’', '#8216': '‘',
  '#8220': '“', '#8221': '”', '#8211': '–', '#8212': '—', '#8230': '…',
};

/** Turns WooCommerce's HTML descriptions into a plain, single-line text. */
function plainText(html: string) {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#?\w+);/g, (match, key: string) => entities[key] ?? match)
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchStoreProducts(origin: string): Promise<StoreProduct[] | undefined> {
  try {
    const endpoint = new URL('/wp-json/wc/store/v1/products?per_page=100&orderby=menu_order&order=asc', origin);
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return undefined;
    const data: unknown = await response.json();
    return Array.isArray(data) ? data as StoreProduct[] : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Finds the WooCommerce grouped product that powers the bag handoff ("add several products at once").
 * It is never displayed as a storefront product: it only exists so WooCommerce's own grouped
 * add-to-cart handler can fill the shop cart from a single link.
 */
async function findCartTrigger(origin: string, remote: StoreProduct[]): Promise<number | undefined> {
  if (WOO_CART_TRIGGER) return WOO_CART_TRIGGER;
  const listed = remote.find((product) => product.type === 'grouped');
  if (listed) return listed.id;
  // The grouped product may be hidden from the catalogue list: look it up by its expected slug.
  for (const slug of ['carrito', 'cart']) {
    try {
      const endpoint = new URL(`/wp-json/wc/store/v1/products?slug=${slug}&per_page=20`, origin);
      const response = await fetch(endpoint, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(6000) });
      if (!response.ok) continue;
      const data: unknown = await response.json();
      const grouped = Array.isArray(data) ? (data as StoreProduct[]).find((product) => product?.type === 'grouped') : undefined;
      if (grouped) return grouped.id;
    } catch { /* try the next slug */ }
  }
  return undefined;
}

/**
 * Merges the editorial catalogue with the live WooCommerce catalogue:
 * - editorial products keep their copy, illustrations and localized slugs, but take price, stock and availability from WooCommerce;
 * - products that only exist in WooCommerce are appended using their WooCommerce name, description and image;
 * - grouped products are reserved as the bag/checkout handoff trigger and never listed;
 * - when WooCommerce cannot be reached, the editorial catalogue is returned unchanged (pilot mode).
 */
export async function loadWooCommerceCatalog(origin: string, editorial: readonly Product[]): Promise<CatalogResult> {
  const remote = await fetchStoreProducts(origin);
  if (!remote || remote.length === 0) return { products: editorial, cartTriggerId: WOO_CART_TRIGGER, live: false };
  const cartTriggerId = await findCartTrigger(origin, remote);

  const remoteById = new Map(remote.map((product) => [product.id, product]));
  const merged: Product[] = [];
  const usedSlugs = new Set<string>();
  const editorialIds = new Set<number>();

  for (const product of editorial) {
    usedSlugs.add(product.slug.es);
    usedSlugs.add(product.slug.en);
    if (product.wooId === null) {
      merged.push(product);
      continue;
    }
    editorialIds.add(product.wooId);
    const match = remoteById.get(product.wooId);
    if (!match) continue; // No longer published in WooCommerce: stop listing it.
    const live = readLive(match);
    merged.push(live ? { ...product, live, wooSlug: match.slug || undefined } : product);
  }

  for (const item of remote) {
    if (editorialIds.has(item.id) || item.type === 'grouped') continue;
    const live = readLive(item);
    const name = plainText(item.name || '');
    const slug = (item.slug || '').trim();
    if (!live || !name || !slug || usedSlugs.has(slug)) continue;
    const description = plainText(item.short_description || '') || plainText(item.description || '') || name;
    const imageUrl = item.images?.find((image) => typeof image.src === 'string' && image.src)?.src;
    usedSlugs.add(slug);
    merged.push({
      sku: item.sku || `WOO-${item.id}`,
      wooId: item.id,
      slug: { es: slug, en: slug },
      name: { es: name, en: name },
      phrase: { es: '', en: '' },
      description: { es: description, en: description },
      alt: { es: name, en: name },
      pilotPrice: live.price,
      live,
      image: '',
      imageUrl,
      wooSlug: slug,
      status: 'validation',
      type: 'standard',
      variants: [],
    });
  }

  return { products: merged.length > 0 ? merged : editorial, cartTriggerId, live: merged.length > 0 };
}
