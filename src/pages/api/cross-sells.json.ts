import type { APIRoute } from 'astro';
import { LAUNCH_SKU } from '../../data/launch';
import { commerce } from '../../lib/commerce';
import { getCrossSellMap } from '../../lib/commerce/cross-sells';

/** Same-origin helper for the on-site bag: `{ "<productId>": [crossSellIds...] }`, read from WooCommerce. */
export const GET: APIRoute = async () => {
  const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' };
  // Launch mode sells a single product: there are no other products to suggest.
  if (LAUNCH_SKU) return new Response('{}', { headers });
  const products = await commerce.listProducts();
  const ids = products.flatMap((product) => product.wooId !== null && product.live ? [product.wooId] : []);
  const map = await getCrossSellMap(ids);
  return new Response(JSON.stringify(map), { headers });
};
