import { LAUNCH_SKU } from '../../data/launch';
import { products as editorialProducts, type Product } from '../../data/products';
import type { Locale } from '../../i18n';
import { loadWooCommerceCatalog, WOO_CART_TRIGGER, WOO_ORIGIN } from './woocommerce';

/** How long a Worker isolate reuses a WooCommerce catalogue response before asking WooCommerce again. */
const CACHE_TTL_MS = 30_000;
/** A fallback snapshot is only kept for a moment, so a transient WooCommerce hiccup recovers quickly. */
const FALLBACK_TTL_MS = 3_000;

interface Catalog {
  products: readonly Product[];
  cartTriggerId?: number;
  live?: boolean;
}

let cache: (Catalog & { expiresAt: number }) | undefined;
let pending: Promise<Catalog> | undefined;

/** In launch mode only the launch SKU is listed, so it is the only product that can be added to the bag. */
function applyLaunchFilter(catalog: Catalog): Catalog {
  if (!LAUNCH_SKU) return catalog;
  const only = catalog.products.filter((product) => product.sku === LAUNCH_SKU);
  if (only.length > 0) return { ...catalog, products: only };
  // Keep the launch landing usable even if WooCommerce unpublished the SKU or is unreachable.
  return { ...catalog, products: editorialProducts.filter((product) => product.sku === LAUNCH_SKU) };
}

async function readCatalog(): Promise<Catalog> {
  if (cache && cache.expiresAt > Date.now()) return cache;
  if (!pending) {
    pending = loadWooCommerceCatalog(WOO_ORIGIN, editorialProducts)
      .then((result) => {
        const catalog = applyLaunchFilter(result);
        cache = { ...catalog, expiresAt: Date.now() + (catalog.live ? CACHE_TTL_MS : FALLBACK_TTL_MS) };
        return catalog;
      })
      .catch(() => cache ?? applyLaunchFilter({ products: editorialProducts, cartTriggerId: WOO_CART_TRIGGER }))
      .finally(() => { pending = undefined; });
  }
  return pending;
}

/** Live catalogue from WooCommerce, with the editorial catalogue as a fallback when WooCommerce is unreachable. */
export async function listProducts(): Promise<readonly Product[]> {
  return (await readCatalog()).products;
}

/** WooCommerce grouped product ID used to move the whole bag into the shop cart in one step. */
export async function getCartTriggerId(): Promise<number | undefined> {
  return (await readCatalog()).cartTriggerId;
}

export function findProduct(products: readonly Product[], locale: Locale, slug: string) {
  return products.find((product) => product.slug[locale] === slug);
}

/** WooCommerce product ID to add to the bag, or undefined when the product is not directly purchasable. */
export function purchasableId(product: Product) {
  if (product.type === 'standard' && product.live?.inStock && product.live.purchasable) {
    return product.wooId ?? undefined;
  }
}

/** Resolves WooCommerce cross-sell IDs against the storefront catalogue. */
export function findCrossSells(products: readonly Product[], ids: readonly number[], excludeId?: number) {
  const wanted = new Set(ids);
  return products.filter((product) =>
    product.wooId !== null && product.wooId !== excludeId && wanted.has(product.wooId) && product.live !== undefined);
}

export interface CommerceAdapter {
  listProducts(): Promise<readonly Product[]>;
}

export const commerce: CommerceAdapter = {
  listProducts,
};

/** Public URL of the WordPress + WooCommerce shop (checkout, payments and order emails live there). */
export const shopOrigin = WOO_ORIGIN;

export const delivery = {
  verifiedZipCodes: [] as readonly string[],
};
