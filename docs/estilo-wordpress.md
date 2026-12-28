# Cómo hacer que el checkout de WordPress se vea como blessedhome.us

El checkout se sigue pagando en `shop.blessedhome.us`, pero podemos vestirlo con la misma identidad de la web: fondo marfil, títulos en Cormorant Garamond, texto en Nunito Sans y botón terracota. No hace falta tocar archivos del tema ni instalar plugins: todo se hace desde el panel de WordPress y con un bloque de CSS que ya está listo en `wordpress/blessedhome-checkout.css`.

## Identidad a igualar

| Uso | Color / tipografía |
| --- | --- |
| Fondo | Marfil `#FBF7EF` |
| Superficie / líneas | Lino `#E9DFCE`, borde `#DACDBB` |
| Texto | Midnight `#1F2A37`; texto secundario `#665A50` |
| Botón principal | Terracota `#A6492D` (hover `#873A24`), texto blanco, radio 6 px |
| Acento | Dorado `#E0A84A` |
| Títulos | Cormorant Garamond 600 |
| Texto, campos y botones | Nunito Sans 400–800 |

## Paso 1: identidad del sitio

1. En el admin de WordPress ve a **Settings → General** y cambia **Site Title** de `WordPress Blog` a `Blessed Home` (y el tagline si quieres).
2. Si prefieres usar el logo en lugar del nombre: sube `blessed-home-logo.png` (está en la raíz del proyecto) en **Media → Add New**. Más abajo, en el paso 2, puedes reemplazar el bloque de título por un bloque **Site Logo** que enlace a `https://blessedhome.us`.

## Paso 2: plantilla del checkout sin el header/footer de WordPress

El checkout actual usa el tema de bloques y hereda su cabecera y su pie. Para que el cliente no se distraiga y se sienta en Blessed Home:

1. Ve a **Appearance → Editor** (Editor del sitio).
2. Abre **Templates → Add New Template** (o el ícono `+`), elige una plantilla de tipo **Page** y llámala `Checkout`.
3. En esa plantilla:
   - Borra el bloque **Header** y el **Footer** que trae por defecto.
   - Al inicio agrega un bloque **Group** (ancho completo, fondo marfil `#FBF7EF`, borde inferior `#DACDBB`) con un **Site Title** o **Site Logo** centrado que enlace a `https://blessedhome.us`.
   - Debajo deja el bloque **Post Content** (es el que muestra el checkout).
   - Al final agrega un párrafo chico y centrado: `© Blessed Home · blessedhome.us`.
4. Guarda con **Save**.
5. Ahora ve a **Pages → Checkout → Edit**. En la barra lateral derecha, en **Template**, elige la plantilla `Checkout` que acabas de crear y guarda.
6. Repite lo mismo para la página del carrito: crea o reutiliza una plantilla `Cart` (o asígnale también `Checkout`) en **Pages → Cart**.

> La página del carrito casi no se verá porque desde `blessedhome.us` el botón **Pagar** ahora lleva directo a `/checkout/`, pero conviene que tenga el mismo estilo por si alguien llega desde un correo o un enlace viejo.

## Paso 3: limpiar el contenido del checkout

Con **Pages → Checkout → Edit** abierto:

1. Verás el bloque **WooCommerce Checkout** con Contact information, Shipping address, Shipping options, Payment options y el resumen del pedido. Déjalos como están.
2. Arriba del checkout actualmente aparece el bloque **Express Checkout** con los botones de **WooPay, Google Pay y Amazon Pay**. Esos botones tienen sus propios colores y no se pueden pintar con CSS. Si quieres un checkout limpio con la identidad de Blessed Home, selecciona ese bloque y bórralo; si prefieres dejar los pagos exprés, déjalo (solo se verán en dispositivos compatibles).
3. Si no usas el campo de nota del pedido, puedes quitar el bloque **Order note**; si lo usas, déjalo.
4. Pulsa **Update** para guardar la página.

## Paso 4: pegar el CSS de la marca

1. Abre el archivo `wordpress/blessedhome-checkout.css` del proyecto y copia todo su contenido.
2. En WordPress ve a **Appearance → Editor → Styles** (el ícono de estilos, a la derecha del nombre del tema) → menú de tres puntos → **Additional CSS**.
3. Pega el CSS y pulsa **Save**.
   - Alternativa: si tu tema muestra **Appearance → Customize → Additional CSS**, puedes pegarlo ahí.
4. El CSS hace, entre otras cosas:
   - fondo marfil y texto Midnight en `body.woocommerce-checkout` y `body.woocommerce-cart`;
   - carga Cormorant Garamond y Nunito Sans desde Google Fonts y los aplica a títulos, textos, campos y botones;
   - convierte el botón **Place Order** en terracota, alto y con radio 6 px;
   - da a los campos borde `#DACDBB`, radio 5 px y foco terracota;
   - estiliza el nombre del sitio en la cabecera y oculta el menú de WordPress si existiera;
   - suaviza el aviso verde de “producto agregado al carrito”.
5. Si más adelante quieres que **toda** la tienda (no solo checkout y carrito) use la misma base, al final del archivo hay un bloque comentado: quita los `/* */` que lo envuelven y guarda.

## Paso 5: comprobar

1. Abre una ventana de incógnito y entra a:
   `https://shop.blessedhome.us/checkout/?add-to-cart=13&quantity=1`
2. Deberías ver: fondo marfil, “Blessed Home” arriba con tipografía serif, títulos de sección en Cormorant, campos con borde beige, resumen del pedido a la derecha y botón **Place Order** terracota.
3. Prueba también en el celular (el checkout de WooCommerce pasa a una columna).
4. Haz una compra de prueba (con WooPayments en modo test o Zelle) para confirmar que el estilo no tapa ningún campo ni botón.
5. Si tienes un plugin de caché (LiteSpeed, WP Rocket, etc.), vacíalo después de guardar y vuelve a probar en incógnito.

## Notas y límites

- Los selectores del CSS están probados con el tema de bloques y la versión de WooCommerce que tiene hoy `shop.blessedhome.us`. Si cambias de tema o de plantilla del checkout, puede que algún selector necesite un ajuste menor; los nombres de clase (`wc-block-components-*`) son los mismos mientras uses los bloques de WooCommerce.
- No cambies el checkout a shortcode clásico (`[woocommerce_checkout]`): el CSS está hecho para el checkout de bloques.
- Los botones de **WooPay / Google Pay / Amazon Pay** conservan su diseño propio; por eso se recomienda quitar el bloque Express Checkout si se busca una estética uniforme.
- El checkout sigue en inglés (el idioma del sitio de WordPress). El CSS no cambia los textos, solo la apariencia.
- El estilo del **correo de confirmación de pedido** no se cambia desde aquí; eso se edita en **WooCommerce → Settings → Emails** (plantillas de correo).
- Si prefieres no hacerlo tú, con acceso al admin de WordPress (o a un usuario administrador) aplico estos pasos y dejo el checkout igualado a la web.
