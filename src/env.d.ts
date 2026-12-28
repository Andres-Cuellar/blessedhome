/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Origin of the WordPress + WooCommerce installation. Defaults to https://shop.blessedhome.us */
  readonly WOO_ORIGIN?: string;
  /** Optional explicit ID of the WooCommerce grouped product used to move the bag into the shop cart. */
  readonly WOO_CART_TRIGGER?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
