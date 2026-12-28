/**
 * On-site bag stored in the browser (localStorage).
 *
 * Adding and editing products happens entirely on blessedhome.us, so the bag cannot fail
 * because of the shop. Checkout is still WooCommerce's: "Pagar" sends the whole bag straight
 * to the shop checkout. With several products it uses WooCommerce's native grouped
 * add-to-cart handler (checkout/?add-to-cart=<grouped id>&quantity[<product id>]=<qty>...);
 * with a single product it uses checkout/?add-to-cart=<id>&quantity=<qty>.
 * Cross-sell suggestions come from the cross-sells configured in WooCommerce.
 */

type CatalogItem = {
  name: { es: string; en: string };
  price: number;
  slug: { es: string; en: string };
  image?: string;
};
type Catalog = Record<string, CatalogItem>;
type BagItem = { id: number; quantity: number };
type CrossSellMap = Record<string, number[]>;

const STORAGE_KEY = 'blessedhome-bag-v1';

export function mountBag() {
  const drawer = document.querySelector<HTMLDialogElement>('#bag-drawer[data-bag]');
  const button = document.querySelector<HTMLButtonElement>('.bag[data-dialog-open="bag-drawer"]');
  const count = button?.querySelector<HTMLElement>('[data-bag-count]');
  const content = drawer?.querySelector<HTMLElement>('[data-bag-content]');
  const empty = drawer?.querySelector<HTMLElement>('[data-bag-empty]');
  const status = drawer?.querySelector<HTMLElement>('[data-bag-status]');
  if (!drawer || !button || !count || !content || !empty || !status) return;

  let catalog: Catalog = {};
  try { catalog = JSON.parse(drawer.dataset.catalog ?? '{}') as Catalog; } catch { /* empty catalogue */ }

  const language = drawer.dataset.locale === 'en' ? 'en' : 'es';
  const origin = (drawer.dataset.origin ?? '').replace(/\/+$/, '');
  const triggerId = Number(drawer.dataset.trigger) > 0 ? Number(drawer.dataset.trigger) : undefined;
  const bagLabel = drawer.dataset.label ?? '';
  const money = new Intl.NumberFormat(language === 'en' ? 'en-US' : 'es-US', { style: 'currency', currency: 'USD' });

  let items: BagItem[] = [];
  let crossSells: CrossSellMap = {};
  let crossSellsRequested = false;

  function loadItems(): BagItem[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      if (!Array.isArray(parsed)) return [];
      const loaded: BagItem[] = [];
      for (const raw of parsed) {
        if (!raw || typeof raw !== 'object') continue;
        const id = Number((raw as { id?: unknown }).id);
        const quantity = Math.trunc(Number((raw as { quantity?: unknown }).quantity));
        if (!Number.isSafeInteger(id) || !catalog[String(id)] || !Number.isFinite(quantity)) continue;
        const existing = loaded.find((item) => item.id === id);
        const clamped = Math.min(99, Math.max(1, quantity));
        if (existing) existing.quantity = Math.min(99, existing.quantity + clamped);
        else loaded.push({ id, quantity: clamped });
      }
      return loaded;
    } catch { return []; }
  }

  function saveItems() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* the bag still works for this page view */ }
  }

  function addItem(id: number) {
    if (!catalog[String(id)]) return;
    const existing = items.find((item) => item.id === id);
    if (existing) existing.quantity = Math.min(99, existing.quantity + 1);
    else items.push({ id, quantity: 1 });
    saveItems();
    ensureCrossSells();
    render();
  }

  function updateQuantity(id: number, quantity: number) {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    item.quantity = Math.min(99, Math.max(1, Math.trunc(quantity)));
    saveItems();
    render();
  }

  function removeItem(id: number) {
    items = items.filter((entry) => entry.id !== id);
    saveItems();
    render();
  }

  /** Cross-sells for the whole catalogue, read from WooCommerce through our own Worker. */
  function ensureCrossSells() {
    if (crossSellsRequested || items.length === 0) return;
    crossSellsRequested = true;
    fetch('/api/cross-sells.json', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
      .then((response) => response.ok ? response.json() : undefined)
      .then((data: unknown) => {
        if (data && typeof data === 'object') {
          crossSells = data as CrossSellMap;
          render();
        }
      })
      .catch(() => { /* suggestions are optional */ });
  }

  /** Cross-sell products for what is in the bag that are not in the bag yet. */
  function suggestions() {
    const inBag = new Set(items.map((item) => item.id));
    const ids = new Set<number>();
    for (const item of items) {
      for (const id of crossSells[String(item.id)] ?? []) {
        if (!inBag.has(id) && catalog[String(id)]) ids.add(id);
      }
    }
    return [...ids];
  }

  /**
   * WooCommerce's native grouped add-to-cart handler adds every product in `quantity[...]`
   * to the shop cart in one request. Without the grouped product, only a single-product
   * handoff is possible through the standard `add-to-cart=<id>&quantity=<n>` link.
   */
  function handoffUrl(): string | undefined {
    if (items.length === 0 || !origin) return undefined;
    if (triggerId) {
      const params = new URLSearchParams();
      params.set('add-to-cart', String(triggerId));
      for (const item of items) params.set(`quantity[${item.id}]`, String(item.quantity));
      return `${origin}/checkout/?${params.toString()}`;
    }
    if (items.length === 1) return `${origin}/checkout/?add-to-cart=${items[0].id}&quantity=${items[0].quantity}`;
    return undefined;
  }

  function render() {
    const totalCount = items.reduce((total, item) => total + item.quantity, 0);
    count!.textContent = String(totalCount);
    button!.setAttribute('aria-label', `${bagLabel} (${totalCount})`);
    content!.hidden = items.length === 0;
    empty!.hidden = items.length > 0;
    content!.replaceChildren();
    status!.textContent = '';

    if (items.length === 0) return;

    let subtotal = 0;
    for (const item of items) {
      const info = catalog[String(item.id)];
      subtotal += info.price * item.quantity;
      const row = document.createElement('div');
      row.className = 'bag-line';
      const title = document.createElement('strong');
      title.textContent = info.name[language] || info.name.es;
      const price = document.createElement('span');
      price.textContent = money.format(info.price * item.quantity);

      const input = document.createElement('input');
      input.type = 'number';
      input.min = '1';
      input.max = '99';
      input.value = String(item.quantity);
      input.setAttribute('aria-label', `${drawer!.dataset.quantity}: ${title.textContent}`);
      input.addEventListener('change', () => {
        const value = input.valueAsNumber;
        if (Number.isFinite(value) && value >= 1) updateQuantity(item.id, value);
        else input.value = String(item.quantity);
      });

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = drawer!.dataset.remove ?? '';
      remove.setAttribute('aria-label', `${remove.textContent}: ${title.textContent}`);
      remove.addEventListener('click', () => removeItem(item.id));
      row.append(title, price, input, remove);
      content!.append(row);
    }

    const subtotalLine = document.createElement('p');
    subtotalLine.className = 'bag-subtotal';
    const subtotalLabel = document.createElement('span');
    subtotalLabel.textContent = drawer!.dataset.subtotal ?? '';
    const subtotalValue = document.createElement('strong');
    subtotalValue.textContent = money.format(subtotal);
    subtotalLine.append(subtotalLabel, subtotalValue);
    content!.append(subtotalLine);

    const suggested = suggestions();
    if (suggested.length > 0) {
      const section = document.createElement('div');
      section.className = 'bag-suggestions';
      const heading = document.createElement('h3');
      heading.textContent = drawer!.dataset.crossTitle ?? '';
      section.append(heading);
      for (const id of suggested.slice(0, 4)) {
        const info = catalog[String(id)];
        const row = document.createElement('div');
        row.className = 'bag-suggestion';
        const name = document.createElement('span');
        name.textContent = `${info.name[language] || info.name.es} · ${money.format(info.price)}`;
        const add = document.createElement('button');
        add.type = 'button';
        add.dataset.addToBag = String(id);
        add.textContent = drawer!.dataset.crossAdd ?? '';
        row.append(name, add);
        section.append(row);
      }
      content!.append(section);
    }

    const checkoutUrl = handoffUrl();
    if (checkoutUrl) {
      const checkout = document.createElement('a');
      checkout.className = 'cta';
      checkout.href = checkoutUrl;
      checkout.append(drawer!.dataset.checkoutLabel ?? 'Checkout');
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      checkout.append(arrow);
      // The shop cart/checkout is the source of truth once the bag is handed over.
      checkout.addEventListener('click', () => { items = []; saveItems(); });
      content!.append(checkout);
    } else {
      const checkout = document.createElement('button');
      checkout.className = 'cta';
      checkout.type = 'button';
      checkout.disabled = true;
      checkout.textContent = drawer!.dataset.checkoutLabel ?? 'Checkout';
      content!.append(checkout);
      status!.textContent = drawer!.dataset.unavailable ?? '';
      if (import.meta.env.DEV && items.length > 1 && !triggerId) {
        console.warn('[blessedhome] Para pagar varios productos a la vez, crea el producto agrupado "Carrito" en WooCommerce (o define WOO_CART_TRIGGER).');
      }
    }
  }

  items = loadItems();
  render();
  ensureCrossSells();

  // Any element with data-add-to-bag adds that product: hero CTA, product page, cross-sells and bag suggestions.
  document.addEventListener('click', (event) => {
    const trigger = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-add-to-bag]') : null;
    if (!trigger) return;
    addItem(Number(trigger.dataset.addToBag));
    if (!drawer.open) drawer.showModal();
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    items = loadItems();
    render();
  });
}
