# Prompt maestro — Blessed Home | Landing de venta mobile-first con Astro

## 0. Configuración recomendada de Codex

Modelo recomendado para la implementación inicial: **GPT-6.3 Astra (gpt-6.3-astra), razonamiento High**. Alternativa: GPT-6.2 Sol, High. Para ajustes simples, GPT-6.2 Sol Medium. Estos son parámetros recomendados que el propietario debe seleccionar en Codex; el texto del prompt no cambia por sí solo el modelo activo. Si el modelo recomendado no está disponible, trabaja con el modelo seleccionado y no modifiques ajustes globales ni simules un cambio de modelo.

## 1. Rol y objetivo

Actúa como un diseñador UX/UI senior especializado en ecommerce premium, un desarrollador frontend senior y un especialista en conversión. Construye una landing funcional y bilingüe para **Blessed Home — blessedhome.us**, una boutique de decoración cristiana y regalos con significado, inicialmente para familias latinas en Las Vegas.

El objetivo principal es que una persona procedente de un grupo de Facebook, Instagram, TikTok o WhatsApp pueda ver los cinco productos, apreciar su efecto visual, elegir uno y comprarlo o reservarlo con la menor fricción posible.

Lee el documento adjunto `Blessed-Home-Plan-Consolidado.docx` como fuente de negocio y las imágenes de referencia de los productos que proporcione el propietario. Si el repositorio ya tiene código, inspecciona su estructura y conserva su arquitectura, dependencias, convenciones y funcionalidades. No reinventes el proyecto existente.

**No hagas una página de servicios de impresión 3D.** La marca vende fe, luz y recuerdos para hogares y regalos. Construye una web real, no un mockup dentro de un iPhone, ni una galería de tres pantallas, ni una interfaz que imite aplicaciones de otras marcas.

## 2. Arquitectura y alcance — Astro obligatorio

- **Frontend principal: Astro + TypeScript + Tailwind CSS**, con HTML generado por defecto y arquitectura de islands. No utilizar Next.js ni construir una SPA general en Vite. Astro ya utiliza Vite internamente.
- Incorporar React exclusivamente para el hero interactivo y, si está justificado, el carrito compartido o formularios complejos. Usar `@astrojs/react` y Motion para React únicamente si aporta valor a las animaciones del carrusel. Para navegación y componentes simples, usar Astro, HTML semántico, CSS y JavaScript mínimo.
- Renderizar el hero inicialmente en el servidor/estáticamente con Cruz de Luz visible, de modo que no haya pantalla vacía antes de hidratar. Hidratar el carrusel con `client:load`. Usar `client:idle` o `client:visible` solo para interactividad no crítica. Las secciones estáticas deben permanecer en `.astro`, sin hidratar toda la página. FAQ con details/summary nativos cuando sea suficiente.
- Fuente comercial definitiva: **WordPress + WooCommerce en modalidad headless**, manteniendo WooCommerce como fuente única de productos, inventario, precios, pedidos, impuestos y pagos. Un único carrito y checkout. Astro maneja diseño, contenido, navegación y landings.
- Si ya hay WordPress, conservarlo como backend de comercio, sin duplicar productos ni datos. Si no existe, desarrollar primero Astro con un catálogo local de prueba y un CommerceAdapter intercambiable; no instalar otro backend de ecommerce.
- Etapa 1: sitio Astro estático, diseño, landings y animaciones. Etapa 2: conectar WooCommerce mediante Store API, habilitar carrito/checkout real y GHL. Elegir SSR o rutas server-side puntuales con un adaptador adecuado al hosting únicamente cuando haga falta acceder a sesión, procesar formularios, personalización o proteger credenciales.
- Para la integración inicial, preferir checkout nativo de WooCommerce (Stripe allí), mediante navegación a la tienda y una transferencia de carrito/sesión probada, o flujo mismo origen/reverse proxy apropiado. No asumir que un carrito creado en un subdominio aparece automáticamente en otro. Si se usa Store API con Cart-Token, conservar de forma segura el contexto de sesión y validar checkout, métodos de pago y manejo de errores; no exponer credenciales administrativas. No desarrollar checkout headless completo salvo decisión posterior.
- La tarea prioritaria es la landing principal, el hero con los cinco productos, las cinco fichas reutilizables y el sistema bilingüe. No simular pagos exitosos ni IDs/stock ficticios, ni publicar o aceptar cobros sin autorización.
- Documentar: `src/pages/index.astro`, `src/pages/en/index.astro`, rutas de producto localizadas, `src/layouts/BaseLayout.astro`, componentes Astro y React islands separados, `src/data/products.ts`, `src/i18n/`, `src/lib/commerce/`. Usar un único catálogo central.

## 3. Dirección visual y design tokens

Crea una experiencia de boutique editorial, con nivel de acabado de una marca de decoración contemporánea. Referencias conceptuales: fotografía de interiores cálidos, madera natural, paredes claras, lino, luz de tarde, sombras suaves y arte decorativo.

| Token | Hex | Uso |
|---|---|---|
| Ivory | #FBF7EF | Fondo predominante |
| Linen | #E9DFCE | Fondos secundarios, bordes ligeros |
| Midnight | #1F2A37 | Texto, logo y contrastes |
| Terracotta | #A6492D | CTA de compra |
| Gold | #E0A84A | Cruz del logo y acentos muy puntuales |

- Tipografías: **Cormorant Garamond** 500–600 para titulares editoriales y **Nunito Sans** 400–700 para texto, precio, navegación y botones. Cargar archivos locales o Google Fonts según el proyecto, con font-display: swap y fallbacks.
- H1 móvil: clamp(42px, 10vw, 60px), interlineado 0.95–1.05. H2 36–44 px. Texto 15–17 px. CTA 16 px semibold. Precios legibles con números tabulares.
- No usar dorado como texto sobre marfil. Contraste accesible. No usar sombras pesadas, degradados multicolores, glassmorphism exagerado, badges repetitivos, bloques tipo dashboard o cards con excesivas esquinas redondeadas.
- Formas: imágenes amplias con bordes de 12–20 px como máximo; separación generosa, líneas y contornos discretos.
- Logo: usar el archivo autorizado de Blessed Home si está disponible; si no, usar nombre tipográfico y un símbolo conceptual discreto de casa con cruz. No dar por aprobado un logo definitivo.
- Iconos lineales, stroke-width 1.5–1.75. No usar emojis como iconos de la interfaz.
- Todo debe parecer una web comercial hecha por un equipo de diseño, no una plantilla genérica generada por IA.

## 4. Responsive y cabecera

Mobile-first real, desde 320 px. Sin marcos de teléfono, falsas barras de estado, Dynamic Island ni scroll horizontal del documento.

- Contenedor principal: max-width 1440 px; ancho 100%; márgenes laterales móviles de 16–20 px y escritorio de 40–64 px.
- Cabecera de altura aproximada 64–72 px, sticky opcional, sin tapar contenido.
- En móvil: menú hamburguesa a la izquierda, logo centrado, bolsa de compra a la derecha. El contador refleja exclusivamente el carrito real, empezando en cero. Integrar un selector compacto ES / EN visible y accesible sin sobrecargar las tres columnas (en una segunda línea estrecha si hace falta).
- Escritorio: logo a la izquierda; navegación central Colección / Entregas / Nosotros; selector de idioma y bolsa a la derecha.
- Drawer móvil: ancho min(320px, 85vw), fondo marfil, overlay oscuro, apertura suave. Links a inicio, colección, entregas y preguntas/contacto. Cierre por Escape, overlay y botón X; focus trap y restauración de foco.
- Opcional: franja de información local, solo si la cobertura está configurada: “Entrega gratis los sábados en zonas seleccionadas de Las Vegas” / “Free Saturday delivery in selected Las Vegas areas”. Mientras no esté configurada, mostrar “Entregas locales los sábados — cobertura por confirmar”.

## 5. Hero: cinco productos en un carrusel

Este es el componente principal. Inspirarse en la cámara editorial de un ecommerce premium y en los patrones de carrusel centrado del ejemplo, pero construir el diseño original de Blessed Home.

### Composición móvil (360–430 px)

1. Encabezado editorial centrado: **Luz y fe para tu hogar.** / **Bring faith into your home.**
2. Breve línea de valor: “Decoración cristiana y regalos con significado.” / “Meaningful Christian decor and gifts.”
3. Carrusel de cinco productos, iniciando siempre con Cruz de Luz. El item activo ocupa aprox. 72–82% del ancho útil, altura adaptable de 250–310 px en móvil; productos adyacentes aparecen parcialmente a ambos lados como indicio de swipe. No intentar comprimir cinco imágenes completas dentro de 375 px.
4. Imagen central expresiva, con una ambientación diferenciada por producto, no fotografías de suplementos ni auriculares. Mostrar el efecto de luz con claridad en el producto estrella. No superponer texto ilegible sobre el producto.
5. Indicadores de posición (cinco puntos) o contador discreto 01 / 05. Flechas accesibles; no deben cubrir el producto.
6. Panel de información **estable** bajo la imagen: nombre del producto, frase emocional, precio, cantidad si se admite y CTA amplio. Nombre y precio cambian con el índice activo sin saltos perceptibles de altura.
7. CTA primario ancho 100%, alto 54–58 px, terracota, texto blanco: **Comprar ahora / Buy Now**. Icono discreto de bolsa o flecha derecha. CTA secundario “Ver detalles / View details” como link. En modo preventa no disponible, CTA cambia a “Reservar / Join the waitlist” con comunicación honesta.
8. Mostrar información de delivery relevante debajo del botón cuando esté disponible. El héroe debe procurar mostrar CTA antes de mucho scroll en 390×844, sin recortar contenido en pantallas pequeñas. No usar altura fija de teléfono.

### Composición escritorio

- Hero narrativo centrado, max-width 1240 px.
- Carrusel de cinco posiciones: lejana izquierda / izquierda / centro / derecha / lejana derecha. Activo ancho 360–420 px aprox.; adyacentes 180–230 px, lejanos 130–180 px, ajustados al viewport.
- Activo escala 1, opacidad 1. Adyacentes escala 0.82, opacidad 0.70–0.85. Lejanos escala 0.65, opacidad 0.35–0.5. Imágenes laterales clicables y oculta del foco cada clon no interactivo.
- Mostrar cinco productos en el sistema de carrusel; en tablets y móviles reducir número visible sin perder navegación a ninguno. Debajo, bloque activo de datos y CTA centrado, ancho máximo aprox. 460 px.
- Usar un espacio editorial y visual balanceado; evitar hero vacío y enorme.

### Interacción y animación

- Índice activo único, cinco productos en loop circular. Flechas, swipe táctil natural, teclado izquierda/derecha, selección por puntos y clic lateral.
- Autoavance cada 5 segundos (no cada 3 para dejar tiempo de leer), con control Pausar/Reproducir visible; pausar en interacción manual, focus, hover, cuando la pestaña esté oculta y cuando el usuario esté seleccionando cantidad.
- Transiciones de transform y opacity de 420–500 ms con cubic-bezier(0.22, 1, 0.36, 1). Evitar animar width/height si genera layout shift; usar contenedores de tamaño estable. Transición breve de foto y datos con una sola fuente de verdad; nunca mostrar precio/nombre de un producto y CTA de otro.
- Cambiar producto con animación sin saltos al volver del quinto al primero. Si hay cantidad, resetear a 1 al seleccionar otro producto. Mantener estado del carrito.
- Entrada suave: fade/translateY de 10–16 px, 300–450 ms; stagger pequeño en cabecera y hero. No hacer esperar para ver contenido o CTA.
- Ken Burns: zoom ambiental muy lento (escala 1.06 a 1 durante 12–16 segundos), solo si no recorta el producto ni altera el efecto real de proyección. En móviles optar por transform ligero; preferir animación solo en imagen activa.
- Scroll Reveal: IntersectionObserver o CSS ligero, opacity y translateY 12–20 px, 400–650 ms; disparar una vez por sección. El contenido debe ser visible si falla JavaScript. No ocultar contenido fuera de vista por defecto de manera irreversible.
- Parallax sutil opcional en fotografía editorial, desplazamiento limitado (máx. 12–20 px), desactivar en móviles si produce jank. Evitar listeners de scroll costosos. Zoom de imagen en hover exclusivo de dispositivos con puntero fino.
- Microinteracciones: Buy Now con active:scale(0.98), feedback de carga y éxito/error real, animación breve de icono y contador de carrito únicamente tras confirmación efectiva; no hacer que una animación represente una compra inexistente. Menú y cart drawer con fade del backdrop y desplazamiento lateral.
- Transiciones de página opcionales usando capacidades de Astro cuando sean compatibles con la versión instalada; mantener foco, historial, idioma y sesión de carrito. No poner todo el sitio bajo un wrapper de Motion ni instalar dependencias de animación redundantes.
- Respetar prefers-reduced-motion: eliminar autoavance y animaciones no esenciales; ofrecer navegación manual.
- Accesibilidad: botones con aria-label traducido, navegación de teclado, regiones semánticas y foco visible. Actualizar el anuncio del activo sin inundar al lector de pantalla durante autoavance. Touch targets >= 44 px.

## 6. Catálogo inicial (datos bilingües)

Precios piloto en USD, no definitivos. No inventar medidas, pesos, materiales exactos, disponibilidad, reseñas, descuentos anteriores ni fechas. Mostrar productos solo con ficha editable; no exponer precios de demostración como oferta activa.

| SKU | Nombre ES | Nombre EN | Frase ES | Frase EN | Precio piloto |
|---|---|---|---|---|---:|
| BH-001 | Cruz de Luz | Divine Light | Apagas la luz… y aparece Él. | Turn off the light… and see His silhouette. | 39.00 |
| BH-002 | Cruz Rostro de Cristo | Holy Cross | Su mirada en tu hogar. | His gaze in your home. | 29.00 |
| BH-003 | Cruz Jesús | Jesus Signature | Su nombre en forma de cruz. | His name, shaped into a cross. | 18.00 |
| BH-004 | Virgen porta-rosario | Holy Mother | Un lugar especial para tu rosario. | A special place for your rosary. | 35.00 |
| BH-005 | Lámpara Recuerdo | Eternal Memory | Su luz sigue en casa. | Their light lives on in your home. | 59.00 |

Descripciones breves:
- BH-001: cruz iluminada que proyecta la silueta de Jesús sobre la pared; producto estrella, sujeto a prueba de prototipo.
- BH-002: cruz de pared con rostro de Cristo.
- BH-003: cruz decorativa de sobremesa formada con el nombre Jesús.
- BH-004: santuario minimalista para colocar el rosario; no afirmar que este viene incluido.
- BH-005: lámpara personalizada con fotografía de un ser querido; requiere carga segura y aprobación de vista previa antes de fabricar.

Define un solo objeto de catálogo/configuración con SKU, id real de WooCommerce cuando exista, slug por idioma, nombre ES/EN, frase ES/EN, descripción ES/EN, precio piloto, imagen(es), texto alternativo, estado, tipo normal/personalizado y variantes verificadas. En producción, precios y stock de WooCommerce prevalecen sobre los datos locales.

Rutas sugeridas ES / EN:
- /producto/cruz-de-luz — /en/product/divine-light
- /producto/cruz-rostro — /en/product/holy-cross
- /producto/cruz-jesus — /en/product/jesus-signature
- /producto/virgen-rosario — /en/product/holy-mother
- /producto/lampara-recuerdo — /en/product/eternal-memory

Las rutas de Astro son las rutas públicas y canónicas. Si los productos WordPress tienen otras rutas, mapear SKU/ID en el adapter y evitar publicar dos fichas indexables para el mismo producto e idioma.

**Orden del carrusel:** Cruz de Luz, Cruz Rostro de Cristo, Cruz Jesús, Virgen porta-rosario, Lámpara Recuerdo.

## 7. Fotos y video: es la parte más importante

Utilizar las fotografías aportadas y aprobadas por el propietario. Si hay siete imágenes de referencia, mapearlas correctamente a los cinco SKU, usando las dos imágenes de la cruz luminosa como alternativas de un mismo producto. No usar URLs de los ejemplos de auriculares o suplementos.

- Guardar assets optimizados localmente, con nombres claros: divine-light-on.webp, divine-light-off.webp, holy-cross.webp, jesus-signature.webp, holy-mother.webp, eternal-memory.webp, etc.
- Si faltan fotos propias, utilizar exclusivamente material autorizado o placeholders neutros claramente identificados como referencias en el prototipo. No presentar imágenes generadas o de terceros como fotos reales de fabricación. No inventar efectos de luz.
- Mantener proporciones; object-fit: contain para producto aislado y object-fit: cover para foto ambiental solo si no corta el producto. No estirar, no repetir una imagen para todos los artículos.
- Preparar fotografía hero a distintas resoluciones (480, 768, 1200 px) con srcset/sizes; portada activa con prioridad alta, las demás diferidas de forma sensata. Reservar dimensiones para evitar CLS.
- Una vez exista video real, añadir un clip corto mostrando el encendido de Cruz de Luz, con poster y control de reproducción. No autoplay con audio. Usar muted/playsinline si se habilita reproducción automática opcional; respetar ahorro de datos y reduced motion.

## 8. Secciones inferiores (en este orden)

### A. Colección — Faith Collection
H2 “Detalles que llenan tu hogar de fe” / “Meaningful details for your home”.
Grid de cinco tarjetas simples, 2 columnas en móvil desde aprox. 360 px, 1 si hace falta en espacio muy estrecho, 3 en tablets y 5 o 3+2 en escritorio según legibilidad. Foto, nombre, precio y link Comprar / Shop o Ver producto si está en preventa. No duplicar textos extensos. Que cada card lleve a la ficha correcta. El quinto personalizado debe abrir el flujo de personalización, no comprar a ciegas.

### B. Una luz que transforma
Sección editorial asimétrica con foto o video de Cruz de Luz y texto:
ES: “Un recordatorio de fe cada noche. Un detalle para tu hogar o para alguien que amas.”
EN: “A daily reminder of faith. A thoughtful gift for your home or someone you love.”
CTA: Descubre Cruz de Luz / Discover Divine Light.
Si hay fotos real del mismo modelo encendido/apagado, usar dos estados seleccionables; no fingir una transformación.

### C. Cómo funciona
Tres pasos breves con iconos lineales:
1. Elige tu detalle / Choose your gift.
2. Lo preparamos bajo pedido / We prepare it to order.
3. Recíbelo en casa / Receive it at home.
En esta sección aclarar que la fecha de entrega se calcula según capacidad y cobertura, sin ofrecer plazos garantizados sin validación.

### D. Entrega local y envíos
“Entrega gratis los sábados” / “Free Saturday delivery” en ZIP codes habilitados de Las Vegas.
Form de ZIP code de 5 dígitos, label real y resultado accesible. Validar contra configuración/backend verificado; si no hay lista confirmada, informar que cobertura está por confirmar y ofrecer contacto. No habilitar todos los ZIP sugeridos solo por el prefijo.
Mostrar siguiente sábado disponible únicamente cuando se consulte un calendario/cupo real. Para destino nacional, mostrar disponibilidad y tarifa calculada en WooCommerce; USPS es el método preferido, con despacho en días de servicio. No prometer tarifa fija $9.95, envío gratis nacional o fecha no confirmada.
Si hay un enlace de contacto real por WhatsApp, mostrarlo discretamente; si falta, usar una opción de formulario configurada, no números inventados.

### E. Preguntas frecuentes
Accordion accesible y traducido. Preguntas: ¿Cómo funciona Cruz de Luz? ¿Qué zonas tienen delivery gratuito? ¿Cuándo recibiré mi pedido? ¿Cómo personalizo Lámpara Recuerdo? ¿Realizan envíos nacionales? ¿Qué pasa si llega dañado?
Responder con información validada, incluyendo que se fabrica bajo pedido, los plazos y costos se confirman, la foto personalizada debe aprobarse y las políticas de reparación/reposición están por definir si no se han publicado. No inventar características, garantía o condiciones eléctricas.

### F. Footer
Logo/nombre, eslogan, links a colección, entregas, contacto, privacidad, términos y políticas de envío/devolución. Selector ES/EN si no queda visible arriba. Redes solo con links reales. No mostrar testimonios hasta tenerlos; no inventar números, estrellas, marcas de tarjetas ni certificados.

## 9. Bilingüe desde el inicio

- Español por defecto para el mercado inicial; inglés completo mediante ES / EN. Rutas localizables (por ejemplo / y /en) y persistencia de preferencia. Usar i18n nativo de Astro con locales es/en, defaultLocale es, prefixDefaultLocale false; rutas / y /en y rutas por idioma para productos. Manejar copy en diccionarios tipados y enlaces localizados. WordPress conserva únicamente las traducciones de datos comerciales que necesite.
- Traducir absolutamente todo: componentes, CTAs, navegación, etiquetas ARIA, formularios, errores, mensajes, metadatos, alt y políticas disponibles; nunca solo traducir el hero.
- Selector mantiene producto activo y carrito si el usuario cambia idioma.
- Formato de precio USD con Intl.NumberFormat por locale. Identificar siempre moneda estadounidense. No convertir a otra moneda.
- SEO: title/description por idioma, canonical y hreflang es-US/en-US cuando corresponda y rutas existentes; usar una sola URL por producto/idioma. Añadir schema.org Product solo con precio y disponibilidad reales de WooCommerce. Sin AggregateRating ficticio.

## 10. Compra, reservas y GHL

### Buy Now / Comprar ahora
Para producto estándar disponible, usar ID real de WooCommerce, variación válida y cantidad. Integrar por CommerceAdapter con Store API (sesión/cookie, nonce o Cart-Token según el flujo) y dirigir al checkout nativo de WooCommerce solo tras verificar que conserva el carrito. Añadir estado de carga y manejo de error. No inventar descuento de 2 x $32 hasta que WooCommerce lo configure. “Ver detalles” abre la URL real del SKU.
Para Lámpara Recuerdo, enviar al flujo de selección/carga de foto y aprobación de vista previa (privacidad y almacenamiento seguro); no fabricar sin aprobación. No guardar archivos sensibles en localStorage.
Si el comercio no está listo o el SKU sigue en validación, mantener CTA “Reservar / Join the waitlist”, sin cobrar. El usuario debe saber que se trata de una lista de interés. No simular éxito si no existe endpoint real.
Bolsa de compra: mostrar contador real, lista de artículos, cantidades, subtotales y checkout de WooCommerce. Si el proyecto ya lo trae, usar la implementación existente. Sin datos falsos.

### GHL
- WooCommerce sigue siendo la fuente de pedidos, inventario, precio y pagos. GHL se conecta por la integración nativa cuando se configure.
- Formulario de interés, si está autorizado y tiene endpoint: nombre, email, teléfono opcional, SKU, ZIP code, idioma, origen/UTM y consentimiento de marketing separado y no premarcado. No exponer tokens de GHL, claves de Stripe, REST API secrets, datos privados ni webhooks privilegiados al navegador.
- Usar endpoint backend autorizado o formulario nativo de GHL configurado; si falta, documentar el punto de integración y no enviar datos a servicios ficticios.
- Producción solo tras confirmación de pago y aprobación de personalización cuando aplique. Seguimiento de envíos, fecha, cupo y coberturas desde sistemas reales, no desde cálculos decorativos.

## 11. Rendimiento, QA y entregables

- Componentes sugeridos: Header.astro, LanguageSwitch.astro, NavigationDrawer, HeroProductCarousel.tsx (island), ProductInfo, ProductGrid.astro, ProductCard.astro, ProductStory.astro, HowItWorks.astro, DeliveryChecker, FAQ.astro, CartDrawer (island), Footer.astro y CommerceAdapter. Estado compartido del carrito entre islands mediante solución ligera (por ejemplo Nano Stores), solo si hace falta.
- Mantener código limpio, responsive y reutilizable, con un solo archivo de tokens y catálogos centralizados; evitar dependencias innecesarias.
- Verificar a 320, 375, 390, 430, 768, 1024 y 1440 px. Sin overflow horizontal, texto cortado, contraste insuficiente ni botones que queden fuera de pantalla.
- Probar cinco productos, loop infinito, swipe, ratón, teclado, pausa, punto activo, CTA de cada SKU, cambio de idioma sin perder estado, menú, carrito vacío, ZIP válido/no válido, personalización y fallas de backend.
- Minimizar scripts y fuentes, respetar lazy loading, usar contenido inicial estable y evitar CLS. Buscar como objetivos, no promesas, LCP < 2.5s, CLS < 0.1 e INP < 200ms cuando se mida en condiciones razonables.
- Añadir estados loading/error/empty, imágenes faltantes, reduced motion y accesibilidad. No publicar ni conectar servicios de producción sin configuración y autorización.
- Entregar implementación Astro funcional local, scripts npm run dev / build / preview, ejecutar astro check, build y pruebas de interacción. Incluir README con integración WooCommerce/GHL, lista de variables de entorno (sin valores secretos) y assets pendientes. Documentar decisiones por definir: fotos reales, URL final, logo, IDs, precios aprobados, capacidad, ZIP codes, políticas, pagos y tracking.
- Renderizar y revisar visualmente el resultado en móvil y escritorio antes de darlo por terminado. Si la referencia de diseño entra en conflicto con la experiencia de compra real, prioriza la experiencia y la claridad.

**Resultado esperado:** una landing de aspecto premium y original, con un carrusel protagonista de los cinco productos, una acción de compra central y experiencia bilingüe consistente. Debe sentirse cálida, ligera y especial, con fotografías que transmitan fe y hogar. No crear solamente un wireframe ni llenar la web con textos de marketing genéricos.


## 12. Referencias técnicas oficiales

- Astro Islands: https://docs.astro.build/en/concepts/islands/
- Astro i18n: https://docs.astro.build/en/guides/internationalization/
- WooCommerce Store API: https://developer.woocommerce.com/docs/apis/store-api/
- WooCommerce Cart Tokens: https://developer.woocommerce.com/docs/apis/store-api/cart-tokens
- OpenAI guía de selección de modelos: https://developers.openai.com/api/docs/guides/model-selection

Verificar las versiones y compatibilidad de las dependencias en el proyecto instalado. No cambiar configuración global de Codex, modelos, permisos ni repositorios externos desde este prompt.
