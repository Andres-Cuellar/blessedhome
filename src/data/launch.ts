/**
 * Launch mode.
 *
 * While this SKU is set, the storefront sells only that product:
 * - `/` and `/en/` render the single-product launch landing for it;
 * - other product routes return 404 and other products are hidden from the catalogue;
 * - the on-site bag only accepts this product (cross-sell suggestions are disabled).
 *
 * Set it to `null` and redeploy to open the full catalogue again.
 */
export const LAUNCH_SKU: string | null = 'BH-001';
