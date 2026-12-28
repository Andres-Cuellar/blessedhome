# Blessed Home

A mobile-first, bilingual storefront for the Faith Collection, built with Astro and deployed on Cloudflare Workers. Astro owns the landing, product pages, copy, SEO, design and an on-site bag stored in the browser. WooCommerce (WordPress + Hestia at `https://shop.blessedhome.us`) is the source for products, prices, stock and cross-sells, and handles the native checkout and payments, untouched.

**Launch mode:** the site is currently selling only Cruz de Luz. `src/data/launch.ts` sets `LAUNCH_SKU = 'BH-001'`; while it is set, `/` and `/en/` render the single-product launch landing (`LaunchLanding.astro`), other product routes return 404, the bag accepts only that SKU and cross-sell suggestions are disabled. Set `LAUNCH_SKU = null` and redeploy to open the full catalogue.

Adding products works entirely on `blessedhome.us`. **Pagar / Checkout** sends the bag straight to WooCommerce's own checkout on the shop:

```
https://shop.blessedhome.us/checkout/?add-to-cart=13&quantity=2
https://shop.blessedhome.us/checkout/?add-to-cart=<grouped product ID>&quantity[13]=2&quantity[15]=1   (multi-product catalogue)
```

There is no proxy, no mu-plugin, no WordPress URL change and no API key.

## Run and verify

Use Node.js 22.24 or later and npm.

```sh
npm ci
npm run dev        # local workerd server
npm run check
npm run build
npm run preview    # workerd preview of the production build
npm test
npm run deploy     # build and deploy the Worker to Cloudflare (needs `npx cf auth login`)
```

The browser tests read the live catalogue from WooCommerce, so they need outbound internet access. If port 4321 is busy, `npm run preview` picks another port: pass it as `PREVIEW_URL=http://localhost:4322`. From another terminal, install Chromium once with `npx playwright install chromium`. Set `SCREENSHOT_DIR` to capture mobile and desktop review images, or `CHROME_EXECUTABLE` to test with an installed Chromium-based browser.

## Project map

| Path | Responsibility |
| --- | --- |
| `src/pages/index.astro`, `src/pages/en/index.astro` | Spanish and English roots. With `LAUNCH_SKU` set they render the single-product launch landing; otherwise the full storefront. |
| `src/components/LaunchLanding.astro` | Cruz de Luz launch landing: benefit ticker, hero with an on/off light switch (lit room photo ↔ raw cutout), before/after comparison slider (one frame with the unlit and lit photos, draggable and keyboard accessible), story, value stack + offer, how it works, launch FAQ, policies and a sticky bottom CTA that appears after the hero and steps aside at the footer. Scroll reveals and motion respect `prefers-reduced-motion`. One `h1`, no other products. |
| `src/data/launch.ts` | `LAUNCH_SKU` switch. While set, catalogue, bag, cross-sells and product routes are limited to that SKU. |
| `src/data/legal.ts`, `src/components/LegalPage.astro`, `src/pages/terminos.astro` (+ `privacidad`, `envios-y-devoluciones`, `en/terms`, `en/privacy`, `en/shipping-returns`) | Legal pages in Spanish and English (terms and conditions, privacy policy, shipping and returns) rendered in the site layout; all copy lives in `src/data/legal.ts`. |
| `src/pages/producto/[slug].astro`, `src/pages/en/product/[slug].astro` | Localized product routes, served on demand from the WooCommerce catalogue, with the product's WooCommerce cross-sells. |
| `src/pages/product/[slug].astro` | Redirects WooCommerce product permalinks (`/product/<slug>/`) to the localized Astro product page. |
| `src/pages/api/cross-sells.json.ts` | Same-origin JSON map (`productId → cross-sell IDs`) used by the on-site bag. |
| `src/pages/api/contact.ts` | Contact form endpoint: validates name/email/message, honeypot and forwards to WordPress `/wp-json/bh/v1/contact`. |
| `src/layouts/BaseLayout.astro`, `src/components/Header.astro` | Language metadata, canonical links, navigation drawer, bag button/drawer and footer. |
| `src/components/` | Astro sections, native dialogs and the React carousel island. |
| `src/data/products.ts`, `src/i18n/` | Editorial catalogue (copy, illustrations, localized slugs) and route/format helpers. |
| `src/lib/commerce/woocommerce.ts`, `src/lib/commerce/index.ts` | Live catalogue from the WooCommerce Store API merged with editorial content (30-second cache for live data, 3-second cache for the pilot fallback), launch filter and grouped-product ("Carrito") detection. |
| `src/lib/commerce/bag.ts` | On-site bag: localStorage state, quantity controls, cross-sell suggestions and the handoff URL to the shop checkout. |
| `src/lib/commerce/cross-sells.ts` | Reads WooCommerce cross-sells through a throwaway server-side Store API cart session (5-minute cache); disabled while launch mode is on. |
| `docs/checkout-woocommerce.md` | Setup and operations guide (in Spanish): launch mode, WooCommerce grouped product, cross-sells, Cloudflare, troubleshooting. |
| `docs/estilo-wordpress.md`, `wordpress/blessedhome-checkout.css` | Step-by-step guide (Spanish) and ready-to-paste CSS to style the WordPress/WooCommerce checkout like blessedhome.us. |
| `wordpress/blessedhome-contact.php` | mu-plugin for the contact form: stores each message under **Blessed Home Messages** in WP Admin and emails the site admin. |
| `src/styles/global.css` | Tailwind theme, responsive layout and motion. |
| `public/images/` | Local WebP variants and provisional brand mark. |

## How commerce works

- **Catalogue:** `loadWooCommerceCatalog()` reads `GET /wp-json/wc/store/v1/products` from `WOO_ORIGIN` (defaults to `https://shop.blessedhome.us`) on the server. Products mapped by WooCommerce ID keep their editorial copy, illustrations and localized slugs, but take price, sale price, stock and purchasability from WooCommerce. Products that only exist in WooCommerce (for example, a future NFC prayer tag) are appended automatically with their WooCommerce name, description and image. If WooCommerce is unreachable, the editorial catalogue is shown in pilot mode and only cached for a few seconds. Products unpublished in WooCommerce disappear from the storefront. Grouped products are reserved as the bag handoff trigger and never listed. In launch mode the catalogue is reduced to `LAUNCH_SKU`, so only that product reaches any page or the bag.
- **Bag:** every "Agregar al carrito / Add to cart" button adds the product to a bag stored in `localStorage` (`blessedhome-bag-v1`). Editing the bag never touches the network. The header button shows the item count and opens a drawer with lines, quantities, subtotal, cross-sell suggestions and the checkout button.
- **Checkout handoff:** when a bag contains one product, **Pagar** links straight to `https://shop.blessedhome.us/checkout/?add-to-cart=<id>&quantity=<n>` (the Cruz de Luz launch works this way: `?add-to-cart=13&quantity=<n>`). For two or more products it uses `https://shop.blessedhome.us/checkout/?add-to-cart=<grouped id>&quantity[<product id>]=<qty>…`, which makes WooCommerce's native grouped add-to-cart handler put every item and quantity into the shop checkout in one step. That requires one published grouped product named "Carrito" in WooCommerce (hidden from the storefront; see the docs) or an explicit `WOO_CART_TRIGGER` ID. The bag is cleared on handoff so returning customers do not duplicate items; the shop checkout/cart becomes the source of truth.
- **Cross-sells:** configure them in WooCommerce (Product → Linked products → Cross-sells). The Store API product endpoint does not expose cross-sell IDs, so `cross-sells.ts` reads the `cross_sells` returned by the Store API cart for a throwaway server-side Cart-Token session and caches the IDs for 5 minutes. They are shown on the product page ("Combínalo con / Pairs well with") and in the bag ("Agrega también / Add to your order"). Disabled while launch mode is on.
- **Payments, orders and emails:** fully handled by WooCommerce on `shop.blessedhome.us`, styled from the WordPress theme, in English. No payment keys or API keys live in Astro. No WooCommerce REST API keys (`wc/v3`) are needed for anything the storefront does.
- **Contact:** the landing's contact section shows direct **Send SMS** (`sms:+17029139176`) and **Call** (`tel:+17029139176`) links to (702) 913-9176 (number and links live in `src/data/contact.ts`, also used on the legal pages) plus a contact form that posts to `/api/contact/` and is forwarded to WordPress `/wp-json/bh/v1/contact` (mu-plugin `wordpress/blessedhome-contact.php`). Messages are saved privately in WP Admin → Blessed Home Messages and emailed to the site admin. Install that mu-plugin for the form to deliver; without it the form shows its error message.
- **Footer brand:** `Brand.astro` supports a `light` variant (ivory wordmark) used on the dark footer so the logo is legible.
- **Legal pages:** `/terminos/`, `/privacidad/`, `/envios-y-devoluciones/` and `/en/terms/`, `/en/privacy/`, `/en/shipping-returns/`. Footer links and the landing's "Información y políticas" block point to them. The text is a launch-ready draft (14-day damage notice, free cancellation before production, local Las Vegas delivery and US shipping); review with counsel and edit `src/data/legal.ts`.

Setup, deployment and troubleshooting are documented in [`docs/checkout-woocommerce.md`](docs/checkout-woocommerce.md) (Spanish). The project builds with the Cloudflare CLI (`cf`), not Wrangler: locally run `npm run deploy` (`astro build && cf deploy --prebuilt`); on Cloudflare Workers Builds set the build command to `npm run build` and the deploy command to `npx cf deploy --prebuilt`. If the hosting project's deploy command cannot be changed from `npx wrangler deploy`, the repo ships a local compatibility shim (`tools/wrangler-shim`, wired as the `wrangler` devDependency) that delegates `wrangler deploy` to `cf deploy --prebuilt`. For the Cruz de Luz launch: deploy, attach the `blessedhome.us` custom domain to the Worker and hide the other three products in WooCommerce (Bulk edit → Catalog visibility: Hidden). The grouped "Carrito" product and cross-sells are only needed later, when `LAUNCH_SKU` is set back to `null`. To style the WordPress checkout like blessedhome.us, follow [`docs/estilo-wordpress.md`](docs/estilo-wordpress.md) and paste `wordpress/blessedhome-checkout.css`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `WOO_ORIGIN` | Public URL of the WordPress + WooCommerce shop, used for server-side catalogue and cross-sell reads and for the bag handoff links. Defaults to `https://shop.blessedhome.us`. Rebuild and redeploy if the shop moves. |
| `WOO_CART_TRIGGER` | Optional numeric ID of the WooCommerce grouped product used to hand multi-item bags to the shop cart. Only needed when the grouped product is not detected automatically. |
| `SITE_URL` | Canonical public origin at build time. Defaults to `https://blessedhome.us`. |
| `ASTRO_CACHE_DIR`, `ASTRO_OUT_DIR` | Optional writable paths for the Astro cache and output. |
| `PREVIEW_URL` | Browser test origin. Defaults to `http://localhost:4321`. |
| `CHROME_EXECUTABLE`, `CHROMIUM_SINGLE_PROCESS`, `SCREENSHOT_DIR` | Optional browser test settings. |

## Assets and launch decisions

The house-and-cross mark comes from the plan's provisional cover. Cruz de Luz uses the supplied product photos: matched on/off wall photos (`cruz-de-luz-hero-560/840/1122.webp` lit and `cruz-de-luz-off-560/840/1122.webp` unlit) for the hero light switch, their square crops (`cruz-de-luz-480/768/1200.webp` lit, `cruz-de-luz-off-480/768/1200.webp` unlit) for the gallery, story and product page, and the raw transparent cutout (`cruz-de-luz-cutout.webp`) in the offer band and the bag/sticky thumbnail. Because these are real product photos, Cruz de Luz does not show the "Concept illustration" label, and its copy describes the projected silhouette as a product feature. The previous photos are kept in `backups/cruz-de-luz-v1/`.

The other three products still use labeled concept illustrations generated with the built-in ImageGen tool, in the same square editorial still-life direction: a relief cross with Christ's face, a tabletop cross formed from Jesús and a Virgin Mary shrine with a rosary. They keep the "Concept illustration" label.

- Supply approved photography for the remaining three products and, if available, a short video for Cruz de Luz.
- Confirm the logo, domain, final prices, availability, dimensions and production capacity.
- Confirm local delivery coverage, shipping rates, dates, policies and support channel in WooCommerce and on the storefront.
- Validate end-to-end checkout, shipping, personalization and CRM events in staging once the corresponding services are configured.

The `holy-cross`, `jesus-signature` and `holy-mother` cutout, room and thumbnail assets are ImageGen concepts; their transparent `*-cutout.webp` files are the floating hero assets. The `cruz-de-luz-*` assets are processed from the supplied product photos. The previous `divine-light-*` concept files remain in `public/images/` as an unused backup. WooCommerce product images (for products added only in WooCommerce) replace the local art automatically; the current four WooCommerce products have no images uploaded, so the local art is used.

### Divine Light footage

Add the approved H.264 MP4 as `src/assets/media/divine-light.mp4` and rebuild. Add a frame from the clip as `src/assets/media/divine-light-poster.webp` to display before playback. For clips with meaningful audio, supply localized caption tracks at `src/assets/media/divine-light-es.vtt` and `src/assets/media/divine-light-en.vtt`. Video appears on both home pages and both Divine Light product pages. Without the MP4, the site continues to use the Cruz de Luz product photos.
