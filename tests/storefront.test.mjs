import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { test, before, after } from 'node:test';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const origin = (process.env.PREVIEW_URL || 'http://localhost:4321').replace(/\/+$/, '');
const screenshotDir = process.env.SCREENSHOT_DIR;
const singleProcess = process.env.CHROMIUM_SINGLE_PROCESS === '1';
const executablePath = process.env.CHROME_EXECUTABLE || undefined;
const browser = singleProcess ? null : await chromium.launch({ executablePath });
const contexts = new Set();
after(async () => {
  await Promise.all([...contexts].map((context) => context.close()));
  await browser?.close();
});
before(async () => { if (screenshotDir) await mkdir(screenshotDir, { recursive: true }); });

async function open(path, width, options = {}) {
  const settings = { viewport: { width, height: 844 }, ...options };
  const context = browser ? await browser.newContext(settings) : await chromium.launchPersistentContext('', {
    ...settings,
    executablePath,
    args: ['--single-process'],
  });
  contexts.add(context);
  const page = context.pages()[0] ?? await context.newPage();
  const response = await page.goto(origin + path);
  assert.equal(response?.status(), 200, path);
  return page;
}

async function close(page) {
  const context = page.context();
  contexts.delete(context);
  await context.close();
}

async function ready(page) {
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
}

const launchH1Es = 'Apagas la luz… y aparece Él.';
const launchH1En = 'Turn off the light… and see His silhouette.';
const otherProducts = ['Cruz Rostro de Cristo', 'Cruz Jesús', 'Virgen porta-rosario', 'Holy Cross', 'Jesus Signature', 'Holy Mother'];

test('responsive Cruz de Luz landing in both locales, primary CTA and photo loading', async () => {
  for (const locale of ['/', '/en/']) {
    for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
      const page = await open(locale, width, { reducedMotion: 'reduce' });
      await page.evaluate(() => document.fonts.ready);
      const layout = await page.evaluate(() => {
        const image = document.querySelector('.launch-visual img');
        const cta = document.querySelector('.launch-offer .launch-cta');
        const visual = document.querySelector('.launch-visual-frame');
        const offer = cta.closest('.launch-offer');
        return {
          viewport: document.documentElement.clientWidth,
          document: document.documentElement.scrollWidth,
          heroGap: Math.round(offer.getBoundingClientRect().top - visual.getBoundingClientRect().bottom),
          ctaHeight: Math.round(cta.getBoundingClientRect().height),
          imageLoaded: image.complete && image.naturalWidth > 0,
        };
      });
      assert.equal(layout.viewport, layout.document, `${locale} at ${width}px`);
      assert.ok(layout.ctaHeight >= 50, JSON.stringify(layout));
      // Stacked layout must leave real air between the hero image and the price/CTA block.
      if (width < 900) assert.ok(layout.heroGap >= 24, `hero spacing ${locale} at ${width}px: ${JSON.stringify(layout)}`);
      assert.ok(layout.imageLoaded);
      if (screenshotDir && [390, 1440].includes(width)) {
        await page.screenshot({ path: `${screenshotDir}/${locale === '/' ? 'es' : 'en'}-${width}.png`, fullPage: true });
        await page.screenshot({ path: `${screenshotDir}/${locale === '/' ? 'es' : 'en'}-${width}-hero.png` });
      }
      await close(page);
    }
  }
});

test('Cruz de Luz landing: single product, real photos, price and language switch', async () => {
  const page = await open('/', 1440, { reducedMotion: 'reduce' });
  assert.equal(await page.locator('h1').textContent(), launchH1Es);
  const text = await page.locator('body').innerText();
  for (const other of otherProducts) assert.equal(text.includes(other), false, `should not list ${other}`);
  assert.equal(await page.locator('.carousel, .product-grid, .product-card').count(), 0);
  assert.match(text, /USD\s*39[.,]00/);
  // Real product photos carry no "Concept illustration" label.
  assert.equal(await page.locator('.product-image .art-label, .launch-visual .art-label, .launch-gallery .art-label').count(), 0);
  // Scroll the comparison slider into view so its lazy images load before checking them.
  await page.locator('#collection').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => [...document.querySelectorAll('.launch-compare img')].every((image) => image.complete && image.naturalWidth > 0));
  const images = await page.evaluate(() => [...document.querySelectorAll('.launch-visual img, .launch-compare img')]
    .map((image) => ({ src: image.currentSrc.split('/').pop(), loaded: image.complete && image.naturalWidth > 0 })));
  assert.equal(images.length, 4);
  for (const image of images) {
    assert.match(image.src, /^cruz-de-luz-/);
    assert.ok(image.loaded, JSON.stringify(image));
  }
  const buyButtons = await page.locator('[data-add-to-bag]').all();
  assert.equal(buyButtons.length, 4);
  for (const button of buyButtons) assert.equal(await button.getAttribute('data-add-to-bag'), '13');
  // "Cómo funciona" is a designed three-step section with its own CTA.
  assert.equal(await page.locator('#delivery .launch-step').count(), 3);
  assert.equal(await page.locator('#delivery .launch-step-num').allInnerTexts().then((values) => values.join(',')), '01,02,03');
  assert.equal(await page.locator('#delivery .launch-steps-cta [data-add-to-bag]').count(), 1);
  // Section rhythm: real padding separates "Cómo funciona" from the dark value band above it.
  const rhythm = await page.evaluate(() => {
    const steps = document.querySelector('#delivery');
    const eyebrow = steps.querySelector('.launch-steps-eyebrow');
    const styles = getComputedStyle(steps);
    return {
      padTop: parseFloat(styles.paddingTop),
      padBottom: parseFloat(styles.paddingBottom),
      eyebrowOffset: Math.round(eyebrow.getBoundingClientRect().top - steps.getBoundingClientRect().top),
    };
  });
  assert.ok(rhythm.padTop >= 50 && rhythm.padBottom >= 50, JSON.stringify(rhythm));
  assert.ok(rhythm.eyebrowOffset >= 50, JSON.stringify(rhythm));

  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await page.waitForURL(/\/en\/$/);
  assert.equal(await page.locator('h1').textContent(), launchH1En);
  const englishText = await page.locator('body').innerText();
  for (const other of otherProducts) assert.equal(englishText.includes(other), false, `should not list ${other}`);
  assert.match(englishText, /USD\s*39[.,]00/);
  await close(page);
});

test('only Cruz de Luz has product pages; other products are not reachable', async () => {
  for (const [path, title] of [['/producto/cruz-de-luz/', 'Cruz de Luz'], ['/en/product/divine-light/', 'Divine Light']]) {
    const page = await open(path, 390, { reducedMotion: 'reduce' });
    assert.equal(await page.locator('h1').textContent(), title);
    const cta = page.locator('.product-copy .cta');
    assert.equal(await cta.evaluate((node) => node.tagName), 'BUTTON');
    assert.equal(await cta.getAttribute('data-add-to-bag'), '13');
    await close(page);
  }
  for (const path of ['/producto/cruz-rostro/', '/producto/cruz-jesus/', '/producto/virgen-rosario/', '/en/product/holy-cross/', '/en/product/jesus-signature/', '/en/product/holy-mother/']) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 404, path);
  }
  const crossSells = await (await fetch(origin + '/api/cross-sells.json')).json();
  assert.deepEqual(crossSells, {});
});

test('menu drawer focus and dismissal, empty bag, FAQ and policies', async () => {
  const page = await open('/', 390, { reducedMotion: 'reduce' });
  const menu = page.getByRole('button', { name: 'Abrir menú' });
  await menu.click();
  const drawer = page.getByRole('dialog', { name: 'Blessed Home' });
  assert.equal(await drawer.isVisible(), true);
  for (let index = 0; index < 10; index++) {
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement === document.body || document.querySelector('dialog[open]').contains(document.activeElement)), true);
  }
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.matches('.mobile-menu'));
  await menu.click();
  await page.mouse.click(385, 180);
  assert.equal(await drawer.isVisible(), false);
  await page.getByRole('button', { name: 'Bolsa de compra (0)' }).click();
  assert.equal(await page.getByText('Tu bolsa está vacía.').isVisible(), true);
  await page.locator('#bag-drawer').getByRole('button', { name: 'Cerrar' }).click();
  assert.equal(await page.locator('#zip-checker').count(), 0);
  await page.getByText('¿Cómo funciona Cruz de Luz?').click();
  assert.equal(await page.locator('#faq details[open]').count(), 1);
  await page.locator('.footer').getByRole('link', { name: 'Privacidad', exact: true }).click();
  await page.waitForURL(/\/privacidad\/$/);
  assert.equal(await page.locator('h1').textContent(), 'Política de privacidad');
  await close(page);
});

test('on-site bag only accepts Cruz de Luz and hands off straight to the shop checkout', async () => {
  const page = await open('/', 390, { reducedMotion: 'reduce' });
  await ready(page);
  const drawer = page.locator('#bag-drawer');

  await page.locator('.launch-offer .launch-cta').click();
  await page.waitForFunction(() => document.querySelectorAll('#bag-drawer .bag-line').length === 1);
  assert.equal(await drawer.isVisible(), true);
  assert.equal(await page.locator('.bag [data-bag-count]').textContent(), '1');
  assert.equal(await page.locator('.bag').getAttribute('aria-label'), 'Bolsa de compra (1)');
  assert.equal(await drawer.locator('.bag-line strong').first().textContent(), 'Cruz de Luz');
  assert.match(await drawer.locator('.bag-line > span').first().textContent(), /39[.,]00/);
  assert.match(await drawer.locator('.bag-subtotal').textContent(), /39[.,]00/);

  const qty = drawer.locator('.bag-line input').first();
  await qty.fill('2');
  await qty.dispatchEvent('change');
  assert.equal(await page.locator('.bag [data-bag-count]').textContent(), '2');
  assert.match(await drawer.locator('.bag-subtotal').textContent(), /78[.,]00/);

  // The bag survives a reload.
  await page.reload();
  await page.waitForFunction(() => document.querySelector('.bag [data-bag-count]')?.textContent === '2');
  await page.locator('.bag').click();
  const checkout = drawer.locator('.bag-content a.cta');
  const href = decodeURIComponent(await checkout.getAttribute('href'));
  assert.match(href, /^https:\/\/shop\.blessedhome\.us\/checkout\/\?add-to-cart=/);
  assert.match(href, /quantity(\[13\]=2|=2)/);

  // Handing off clears the local bag; prevent navigation so the storage can be inspected on this origin.
  await checkout.evaluate((link) => link.addEventListener('click', (event) => event.preventDefault()));
  await checkout.click();
  assert.equal(await page.evaluate(() => localStorage.getItem('blessedhome-bag-v1')), '[]');

  // Only Cruz de Luz can be in the bag: another WooCommerce product ID stored by hand is discarded.
  await page.evaluate(() => localStorage.setItem('blessedhome-bag-v1', JSON.stringify([{ id: 15, quantity: 1 }])));
  await page.reload();
  await page.waitForFunction(() => document.querySelector('.bag [data-bag-count]')?.textContent === '0');
  assert.equal(await page.locator('.bag [data-bag-count]').textContent(), '0');
  await page.evaluate(() => localStorage.removeItem('blessedhome-bag-v1'));
  await close(page);
});

test('interactive light switch and sticky bottom CTA', async () => {
  const page = await open('/', 390, { reducedMotion: 'reduce' });
  await ready(page);
  const visual = page.locator('.launch-visual');
  const toggle = page.locator('[data-light-toggle]');
  const state = page.locator('[data-light-state]');
  assert.equal(await visual.getAttribute('data-on'), 'true');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  const action = page.locator('[data-light-action]');
  assert.equal(await action.textContent(), 'Apagar');
  assert.equal(await state.textContent(), 'Encendida');

  await toggle.click();
  assert.equal(await visual.getAttribute('data-on'), 'false');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  assert.equal(await action.textContent(), 'Encender');
  assert.equal(await state.textContent(), 'Apagada');
  assert.equal(await visual.evaluate((element) => element.classList.contains('is-turning-off')), true);
  await toggle.click();
  assert.equal(await visual.getAttribute('data-on'), 'true');
  assert.equal(await state.textContent(), 'Encendida');
  assert.equal(await visual.evaluate((element) => element.classList.contains('is-turning-on')), true);
  // Tapping the picture also flips the switch.
  await page.locator('.launch-visual-frame').click({ position: { x: 40, y: 80 } });
  assert.equal(await visual.getAttribute('data-on'), 'false');
  await page.locator('.launch-visual-frame').click({ position: { x: 40, y: 80 } });
  assert.equal(await visual.getAttribute('data-on'), 'true');

  const bar = page.locator('[data-launch-sticky]');
  assert.equal(await bar.getAttribute('aria-hidden'), 'true');
  assert.equal(await bar.evaluate((element) => element.hasAttribute('inert')), true);
  assert.equal(await bar.locator('[data-add-to-bag]').getAttribute('data-add-to-bag'), '13');

  // Before/after comparison slider: base "Apagada" image + clipped "Encendida" overlay.
  const compare = page.locator('[data-compare]');
  const compareRange = page.locator('[data-compare-range]');
  assert.equal(await page.locator('.launch-compare-frame img').count(), 2);
  assert.equal(await page.locator('.launch-compare-tag-off').textContent(), 'Apagada');
  assert.equal((await page.locator('.launch-compare-tag-on').textContent()).trim(), 'Encendida');
  assert.equal(await compare.evaluate((element) => getComputedStyle(element).getPropertyValue('--pos').trim()), '50%');
  await compareRange.evaluate((input) => { input.value = '80'; input.dispatchEvent(new Event('input', { bubbles: true })); });
  assert.equal(await compare.evaluate((element) => getComputedStyle(element).getPropertyValue('--pos').trim()), '80%');
  await compareRange.focus();
  await page.keyboard.press('ArrowLeft');
  assert.equal(await compareRange.inputValue(), '79');
  assert.equal(await compare.evaluate((element) => getComputedStyle(element).getPropertyValue('--pos').trim()), '79%');

  // The bar appears once the hero is out of view.
  await page.locator('#buy').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('[data-launch-sticky]')?.classList.contains('is-visible'));
  assert.equal(await bar.getAttribute('aria-hidden'), null);
  assert.equal(await bar.evaluate((element) => element.hasAttribute('inert')), false);
  await page.waitForTimeout(500);
  assert.equal(await bar.locator('.launch-sticky-cta').isVisible(), true);

  // …and steps aside when the footer is on screen.
  await page.locator('.footer').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => !document.querySelector('[data-launch-sticky]')?.classList.contains('is-visible'));
  assert.equal(await bar.getAttribute('aria-hidden'), 'true');
  await close(page);
});

test('contact section: finished copy, working form, policies and visible footer logo', async () => {
  const page = await open('/', 390, { reducedMotion: 'reduce' });
  const text = await page.locator('body').innerText();
  const allText = await page.locator('body').textContent();
  for (const placeholder of ['se publicará', 'Estamos definiendo', 'por confirmar']) {
    assert.equal(text.includes(placeholder), false, `placeholder copy: ${placeholder}`);
    assert.equal(allText.includes(placeholder), false, `placeholder copy (hidden): ${placeholder}`);
  }
  assert.equal(await page.locator('[data-contact-form]').count(), 1);
  for (const href of ['/privacidad/', '/terminos/', '/envios-y-devoluciones/']) {
    assert.equal(await page.locator(`#contact .legal-links a[href="${href}"]`).count(), 1, href);
  }
  assert.match(text, /Una vez confirmado el pago, empezamos a producir tu pieza/);
  assert.match(allText, /formulario de contacto/);

  // Footer wordmark is ivory on the dark footer (it used to be dark-on-dark).
  const footerBrand = await page.locator('.footer .brand .boutique-wordmark').evaluate((element) => getComputedStyle(element).color);
  assert.equal(footerBrand, 'rgb(251, 247, 239)');

  // SMS and phone channels with the store number.
  assert.equal(await page.locator('#contact a[href="sms:+17029139176"]').count(), 1);
  assert.equal(await page.locator('#contact a[href="tel:+17029139176"]').count(), 1);
  const channelsText = await page.locator('#contact .launch-contact-channels').innerText();
  assert.match(channelsText, /Enviar SMS/);
  assert.match(channelsText, /Llamar/);
  assert.match(channelsText, /\(702\) 913-9176/);
  assert.equal(await page.locator('#contact .launch-contact-channels a').first().getAttribute('href'), 'sms:+17029139176');

  const form = page.locator('[data-contact-form]');
  await form.scrollIntoViewIfNeeded();
  await form.getByRole('button', { name: 'Enviar mensaje' }).click();
  assert.equal(await form.locator('input[name="name"]').evaluate((element) => element.matches(':invalid')), true);

  let payload = null;
  await page.route('**/api/contact/', async (route) => {
    payload = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });
  await form.locator('input[name="name"]').fill('María');
  await form.locator('input[name="email"]').fill('maria@example.com');
  await form.locator('textarea[name="message"]').fill('¿Hacen envíos a Reno, Nevada?');
  await form.getByRole('button', { name: 'Enviar mensaje' }).click();
  await page.waitForFunction(() => document.querySelector('[data-contact-status]')?.dataset.state === 'success');
  assert.match(await page.locator('[data-contact-status]').textContent(), /Recibimos tu mensaje/);
  assert.equal(payload.name, 'María');
  assert.equal(payload.email, 'maria@example.com');
  assert.equal(payload.locale, 'es');
  assert.equal(await form.locator('input[name="name"]').inputValue(), '');

  // If delivery fails the visitor sees an error instead of a fake success.
  await page.unroute('**/api/contact/');
  await page.route('**/api/contact/', (route) => route.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ ok: false }) }));
  await form.locator('input[name="name"]').fill('María');
  await form.locator('input[name="email"]').fill('maria@example.com');
  await form.locator('textarea[name="message"]').fill('Reintento');
  await form.getByRole('button', { name: 'Enviar mensaje' }).click();
  await page.waitForFunction(() => document.querySelector('[data-contact-status]')?.dataset.state === 'error');
  assert.match(await page.locator('[data-contact-status]').textContent(), /No pudimos enviar tu mensaje/);
  await close(page);
});

test('legal pages: terms, privacy and shipping in both languages', async () => {
  const docs = [
    ['/terminos/', 'Términos y condiciones', 'comenzamos a producir tu pieza', '/en/terms/'],
    ['/privacidad/', 'Política de privacidad', 'No vendemos ni alquilamos tus datos', '/en/privacy/'],
    ['/envios-y-devoluciones/', 'Envíos y devoluciones', '14 días posteriores a la entrega', '/en/shipping-returns/'],
    ['/en/terms/', 'Terms and conditions', 'we start producing your piece', '/terminos/'],
    ['/en/privacy/', 'Privacy policy', 'We do not sell or rent', '/privacidad/'],
    ['/en/shipping-returns/', 'Shipping and returns', 'within 14 days of delivery', '/envios-y-devoluciones/'],
  ];
  for (const [path, title, needle, alternate] of docs) {
    const page = await open(path, 390, { reducedMotion: 'reduce' });
    assert.equal(await page.locator('h1').textContent(), title, path);
    const content = await page.locator('body').textContent();
    assert.match(content, new RegExp(needle, 'i'), path);
    for (const placeholder of ['se publicará', 'Estamos definiendo', 'We’ll publish', 'We’re defining']) {
      assert.equal(content.includes(placeholder), false, `${path}: ${placeholder}`);
    }
    // The language switch on a legal page goes to the same document in the other language.
    assert.equal(await page.locator('.language a[data-language]').getAttribute('href'), alternate, path);
    await close(page);
  }
  // Legal pages also show the SMS / call channels.
  const termsPage = await open('/terminos/', 390, { reducedMotion: 'reduce' });
  assert.equal(await termsPage.locator('.legal-contact a[href="sms:+17029139176"]').count(), 1);
  assert.equal(await termsPage.locator('.legal-contact a[href="tel:+17029139176"]').count(), 1);
  assert.match(await termsPage.locator('.legal-contact').innerText(), /\(702\) 913-9176/);
  await close(termsPage);

  // Footer links point to the localized legal pages.
  const page = await open('/', 1440, { reducedMotion: 'reduce' });
  for (const href of ['/privacidad/', '/terminos/', '/envios-y-devoluciones/']) {
    assert.equal(await page.locator(`.footer nav a[href="${href}"]`).count(), 1, href);
  }
  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await page.waitForURL(/\/en\/$/);
  for (const href of ['/en/privacy/', '/en/terms/', '/en/shipping-returns/']) {
    assert.equal(await page.locator(`.footer nav a[href="${href}"]`).count(), 1, href);
  }
  await close(page);
});

test('launch hero with JavaScript disabled and automated accessibility scan', async () => {
  const staticPage = await open('/', 390, { javaScriptEnabled: false });
  assert.equal(await staticPage.locator('h1').textContent(), launchH1Es);
  assert.equal(await staticPage.locator('.launch-offer .launch-cta').isVisible(), true);
  await close(staticPage);

  for (const [path, width] of [['/', 390], ['/en/', 1440], ['/en/product/divine-light/', 390], ['/terminos/', 390], ['/en/terms/', 1440]]) {
    const page = await open(path, width, { reducedMotion: 'reduce' });
    await ready(page);
    const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    assert.deepEqual(report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })), []);
    await close(page);
  }
});
