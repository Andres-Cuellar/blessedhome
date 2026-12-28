# Bolsa en blessedhome.us, checkout en shop.blessedhome.us

La web (`blessedhome.us`) es un Worker de Cloudflare con Astro. La tienda (`shop.blessedhome.us`) es tu WordPress con WooCommerce en Hestia, tal como está. No hay proxy, ni mu-plugin, ni que cambiar `home`/`siteurl`, ni claves de API.

```
blessedhome.us  (Cloudflare Workers + Astro)
│
├── Portada: landing de lanzamiento de Cruz de Luz (solo ese producto)
├── Catálogo: lee productos, precios, ofertas y stock de la Store API de WooCommerce (solo lectura, sin claves)
├── Bolsa propia: se guarda en el navegador (localStorage), con cantidades y subtotal
└── Pagar  ──►  https://shop.blessedhome.us/checkout/?add-to-cart=13&quantity=2
                  (con varios productos, checkout/?add-to-cart=<ID Carrito>&quantity[13]=2&quantity[15]=1)

shop.blessedhome.us  (WordPress + WooCommerce en Hestia, sin cambios de código)
└── Checkout nativo, tarjeta (WooPayments) o Zelle, correos de pedido y diseño de WordPress
```

## Modo lanzamiento (estado actual)

Ahora mismo la tienda vende **solo Cruz de Luz** (SKU `BH-001`, ID de WooCommerce 13). Se controla con una línea en `src/data/launch.ts`:

```ts
export const LAUNCH_SKU: string | null = 'BH-001';
```

Mientras `LAUNCH_SKU` tenga un SKU:

- `/` (ES) y `/en/` (EN) muestran la **landing de lanzamiento** de Cruz de Luz, sin carrusel ni otros productos.
- Las fichas de los otros productos devuelven 404 y no aparecen en ninguna parte de la web.
- La bolsa solo acepta Cruz de Luz: aunque se manipule el almacenamiento del navegador, cualquier otro producto se descarta.
- Los productos cruzados quedan desactivados (no hay otros productos que sugerir).
- **Pagar** lleva directo a `https://shop.blessedhome.us/checkout/?add-to-cart=13&quantity=<n>` y el checkout de WooCommerce cobra con tarjeta o Zelle.

Para abrir el catálogo completo más adelante: pon `LAUNCH_SKU = null`, vuelve a desplegar y sigue las secciones de “Catálogo completo” de esta guía (producto agrupado “Carrito” y productos cruzados).

### Importante en WooCommerce para el lanzamiento

La web solo permite comprar Cruz de Luz, pero el checkout de `shop.blessedhome.us` sigue aceptando cualquier producto publicado. Para que la tienda tampoco permita agregar los otros tres:

1. Ve a **Products** en el admin de WordPress.
2. Marca las casillas de **Cruz Rostro de Cristo**, **Cruz Jesús** y **Virgen porta-rosario**.
3. En **Bulk actions** elige **Edit** → **Apply** → en **Catalog visibility** elige **Hidden** (o mueve los productos a **Draft**) → **Update**.
4. Deja **Cruz de Luz** publicado y visible, y el producto agrupado “Carrito” si ya lo creaste.

Si un cliente ya tenía otros productos en el carrito de la tienda de una visita anterior, esos productos siguen en su carrito de WooCommerce; no se pueden limpiar desde el enlace de la web. En un navegador nuevo el carrito solo tendrá Cruz de Luz.

## Qué hace cada parte

- **Web (Astro)**: la landing de lanzamiento muestra las fotos reales de Cruz de Luz, su precio, la bolsa y el resto de secciones (historia, cómo funciona, entregas, preguntas frecuentes y políticas). El Worker lee `GET https://shop.blessedhome.us/wp-json/wc/store/v1/products` en el servidor (caché de 30 s) y usa el precio y el stock reales; si WooCommerce no responde, muestra el precio piloto y el botón de disponibilidad.
- **Bolsa propia**: los botones “Agregar al carrito” suman productos a una bolsa guardada en el navegador. El ícono de bolsa de la cabecera muestra la cantidad y abre el panel con líneas, cantidades, subtotal y el botón **Pagar**. Agregar o editar no hace peticiones al servidor.
- **Pagar**: arma el enlace directo al checkout de WooCommerce. Con un solo producto en la bolsa usa `checkout/?add-to-cart=<ID>&quantity=<n>`. Si algún día hay varios productos en la bolsa, usa `checkout/?add-to-cart=<ID del producto agrupado>&quantity[13]=2&quantity[15]=1` (mecanismo nativo de WooCommerce para agregar varios productos y cantidades de una vez). La bolsa de la web se vacía al pulsar Pagar para no duplicar productos si el cliente vuelve.
- **Diseño del checkout**: se ajusta desde WordPress. La guía está en [`docs/estilo-wordpress.md`](estilo-wordpress.md) y el CSS listo para pegar en `wordpress/blessedhome-checkout.css`.

## Catálogo completo (cuando quieras abrir los demás productos)

Solo aplica cuando `LAUNCH_SKU` sea `null`. No hace falta para el lanzamiento de Cruz de Luz.

### 1. Producto agrupado “Carrito” (para pasar varios productos a la vez)

1. Products → Add New. Nombre: `Carrito`. En Product data, elige el tipo **Grouped product**.
2. En la pestaña **Grouped products**, agrega todos tus productos (las cruces y los que sumes, como el tag NFC).
3. Deja el producto publicado y con visibilidad de catálogo normal. La web filtra los productos agrupados y **nunca lo muestra**; solo lo usa como disparador. No lo borres ni lo pases a borrador.
4. Si prefieres ocultarlo del catálogo de la tienda, la web lo busca por el slug `carrito`; si aun así no lo detecta, define su ID en la variable `WOO_CART_TRIGGER` (ver más abajo).

Sin este producto, la bolsa funciona igual y con **un solo producto** el botón Pagar usa el enlace estándar `checkout/?add-to-cart=<ID>&quantity=<n>`. Con **dos o más productos** el botón Pagar queda deshabilitado hasta que exista el producto agrupado.

### 2. Productos cruzados

1. Edita cada producto (por ejemplo, Cruz de Luz) → Product data → Linked products → **Cross-sells**.
2. Agrega el producto complementario (por ejemplo, el tag NFC) y pulsa Update.
3. En unos minutos (la web cachea los cruzados 5 minutos) aparecen en la ficha del producto (“Combínalo con”) y en la bolsa (“Agrega también”). Con el checkout directo, el carrito intermedio de la tienda ya no se ve, así que las sugerencias que importan son las de la web.

## Formulario de contacto

La sección “Contacto” de la landing tiene un formulario real (nombre, correo y mensaje), además de accesos directos para **Enviar SMS** (`sms:+17029139176`) y **Llamar** (`tel:+17029139176`) al **(702) 913-9176**; el número se define en `src/data/contact.ts` y también aparece en las páginas legales. El formulario envía a `/api/contact/` en el Worker, que lo reenvía a `POST /wp-json/bh/v1/contact` en WordPress. Para que funcione hay que instalar un archivo en WordPress:

1. Copia `wordpress/blessedhome-contact.php` a `wp-content/mu-plugins/blessedhome-contact.php` (crea la carpeta si no existe). No hay que configurar nada más.
2. Cada mensaje se envía por correo a la dirección de administración de WordPress (Settings → General → Administration Email Address) y además queda guardado en el admin, en el menú **Blessed Home Messages**.
3. Si el correo no llega, revisa la carpeta de spam; para entrega fiable conviene un plugin SMTP en WordPress. Los mensajes guardados en “Blessed Home Messages” no se pierden aunque falle el correo.
4. Mientras el mu-plugin no esté instalado, el formulario muestra “No pudimos enviar tu mensaje…”; cuando esté, muestra la confirmación.
5. Protección básica: campo trampa para bots, validación en el Worker y en WordPress y límite de un mensaje por correo cada 20 segundos.

Las páginas legales están publicadas en `/terminos/`, `/privacidad/` y `/envios-y-devoluciones/` (en inglés: `/en/terms/`, `/en/privacy/`, `/en/shipping-returns/`). El contenido está en `src/data/legal.ts`. Son textos base redactados para el lanzamiento (entrega local en Las Vegas y envíos en EE. UU., 14 días para avisar de daños, cancelación sin costo antes de producción); conviene que los revise un asesor legal y ajustarlos ahí antes de publicar. El footer y la sección de contacto de la landing enlazan a esas páginas.

## Cloudflare

El proyecto usa `@astrojs/cloudflare` (Workers). No hay rutas especiales ni proxy: el Worker solo renderiza Astro y atiende `/api/cross-sells.json` y `/api/contact/`.

1. Construir y desplegar:

   ```sh
   npm ci
   npx cf auth login   # una sola vez, si no estás autenticado (o exporta CLOUDFLARE_API_TOKEN)
   npm run deploy      # astro build && cf deploy --prebuilt
   ```

   El Worker se llama `blessed-home` (sale del campo `name` de `package.json`).

   **Si usas Cloudflare Workers Builds (conectado a Git)**: en el proyecto del Worker, ve a Settings → Builds & deployments y configura:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx cf deploy --prebuilt`

   No uses `npx wrangler deploy`: `@astrojs/cloudflare` v15 construye con la nueva CLI de Cloudflare (`cf`) en `.cloudflare/output/v1/` y Wrangler rechaza desplegar ese formato. `--prebuilt` reutiliza el build que ya corrió en el paso anterior (sin compilar dos veces). Para probar el comando sin desplegar: `npx cf deploy --prebuilt --dry-run`.

   Si tu proyecto de Workers Builds no te deja cambiar el comando de deploy y sigue ejecutando `npx wrangler deploy`, el repositorio incluye un shim de compatibilidad en `tools/wrangler-shim` (instalado como dependencia local `wrangler` en `package.json`): `wrangler deploy` se redirige automáticamente a `cf deploy --prebuilt`. Para que funcione en Cloudflare hay que subir al repositorio `package.json`, `package-lock.json` y la carpeta `tools/wrangler-shim/`. Si en el log todavía aparece `The following package was not found and will be installed: wrangler@…`, es que el shim no llegó al repositorio.

2. En Cloudflare → Workers & Pages → el Worker `blessed-home` → Settings → Domains & Routes, agrega el dominio personalizado `blessedhome.us` (y opcionalmente `www.blessedhome.us`).
3. `shop.blessedhome.us` queda exactamente como está: no se toca DNS, SSL ni WordPress.
4. No hace falta configurar caché especial.

Variables: no hay secretos.

| Variable | Uso |
| --- | --- |
| `WOO_ORIGIN` | URL pública de la tienda. Por defecto `https://shop.blessedhome.us`. Se usa para leer catálogo, cruzados y para armar los enlaces de la bolsa. Si cambias de dominio la tienda, defínela al construir (`WOO_ORIGIN=https://otra-url npm run build`) y vuelve a desplegar. |
| `WOO_CART_TRIGGER` | Opcional. ID numérico del producto agrupado que usa la bolsa para llenar el checkout de la tienda con varios productos. Solo hace falta si la web no lo detecta sola (por ejemplo, si lo ocultaste del catálogo). |
| `SITE_URL` | Opcional, para el canonical. Por defecto `https://blessedhome.us`. |

## Desarrollo y pruebas

```sh
npm run dev                           # servidor local (workerd)
npm run check
npm run build
npm run preview                       # build de producción en local
PREVIEW_URL=http://localhost:4321 npm test
```

- En local, la landing, la bolsa y el pago funcionan contra el Woo real; el pago se completa en `shop.blessedhome.us`.
- Si el puerto `4321` está ocupado, Astro elige otro (por ejemplo `4322`); usa esa URL en el navegador y en `PREVIEW_URL`.
- Las pruebas de navegador necesitan salida a internet para leer el catálogo. Si la tienda no responde, la web muestra el precio piloto y las pruebas de “Agregar al carrito” fallan.

## Problemas frecuentes

| Síntoma | Causa probable |
| --- | --- |
| La portada muestra el precio piloto y “Ver disponibilidad” | El Worker no pudo leer la Store API de la tienda. Revisa que `https://shop.blessedhome.us/wp-json/wc/store/v1/products` responda JSON o el valor de `WOO_ORIGIN`. Se recupera solo en unos segundos. |
| “Comprar ahora” en la tienda permite agregar otros productos | Los otros productos siguen publicados y visibles en WooCommerce. Aplícalos en Bulk edit → Catalog visibility: Hidden (o Draft). |
| El botón Pagar está deshabilitado con dos o más productos | Estás en catálogo completo y falta el producto agrupado “Carrito” o la web no lo detectó. Créalo publicado y visible, o define `WOO_CART_TRIGGER` con su ID. |
| Los productos cruzados no aparecen en la web | No están configurados como Cross-sells en Woo, pasaron menos de 5 minutos, o estás en modo lanzamiento (los cruzados están desactivados). |
| Al volver de la tienda la bolsa está vacía | Es lo esperado: la bolsa se vacía al pulsar Pagar porque el checkout de la tienda pasa a ser el que manda. El producto sigue en el checkout de `shop.blessedhome.us`. |
| El checkout de la tienda se ve con otro diseño o idioma | Revisa [`docs/estilo-wordpress.md`](estilo-wordpress.md) para el diseño; el idioma se cambia en los ajustes de WordPress. |
