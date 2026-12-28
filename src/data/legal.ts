import type { Locale } from '../i18n';

export type LegalDocKey = 'privacy' | 'terms' | 'shipping';

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
}

export interface LegalDocument {
  title: string;
  description: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  contactHeading: string;
  contactText: string;
}

/** Order matches the footer legal links (copy.legalLinks). */
export const LEGAL_KEYS: readonly LegalDocKey[] = ['privacy', 'terms', 'shipping'];

const paths: Record<Locale, Record<LegalDocKey, string>> = {
  es: { privacy: '/privacidad/', terms: '/terminos/', shipping: '/envios-y-devoluciones/' },
  en: { privacy: '/en/privacy/', terms: '/en/terms/', shipping: '/en/shipping-returns/' },
};

export const legalPath = (locale: Locale, key: LegalDocKey) => paths[locale][key];

const es: Record<LegalDocKey, LegalDocument> = {
  terms: {
    title: 'Términos y condiciones',
    description: 'Condiciones de compra y uso de Blessed Home.',
    updated: 'Última actualización: 27 de diciembre de 2026',
    intro: 'Estos términos regulan el uso de blessedhome.us y las compras de productos Blessed Home realizadas a través de nuestra tienda en línea. Al usar el sitio o completar una compra, aceptas estas condiciones.',
    sections: [
      {
        heading: '1. Quiénes somos',
        paragraphs: [
          'Blessed Home es una tienda de decoración cristiana con base en Las Vegas, Nevada, Estados Unidos. Para cualquier consulta puedes comunicarte con nosotros a través del formulario de contacto de este sitio.',
        ],
      },
      {
        heading: '2. Productos',
        paragraphs: [
          'Los productos se muestran en blessedhome.us con la información y las fotografías disponibles en cada momento. Las fotografías son representativas: el color y la apariencia pueden variar ligeramente según la pantalla, la iluminación y las características de cada pieza.',
          'Cada pieza se elabora bajo pedido. La disponibilidad puede variar según nuestra capacidad de producción.',
        ],
      },
      {
        heading: '3. Precios y forma de pago',
        paragraphs: [
          'Los precios se muestran en dólares de Estados Unidos (USD) y son los vigentes al momento de realizar el pedido.',
          'El pago se realiza al finalizar la compra en el checkout seguro de nuestra tienda, con tarjeta o Zelle. El pedido queda confirmado una vez que el pago es aprobado. No almacenamos los datos de tu tarjeta.',
        ],
      },
      {
        heading: '4. Confirmación y producción del pedido',
        paragraphs: [
          'Al confirmar el pago, comenzamos a producir tu pieza. Te escribimos al correo que indicaste en el pedido para coordinar la entrega según tu ubicación y nuestra capacidad de producción.',
          'Puedes cancelar sin costo antes de que empiece la producción. Para hacerlo, escríbenos lo antes posible desde el formulario de contacto con tu número de pedido.',
          'Nos reservamos el derecho de cancelar un pedido por falta de stock, error evidente de precio o sospecha de fraude. En ese caso te devolvemos el importe pagado.',
        ],
      },
      {
        heading: '5. Envíos y entrega',
        paragraphs: [
          'Realizamos entrega local en Las Vegas, Nevada, y envíos dentro de Estados Unidos. Al confirmar tu compra nos ponemos en contacto para coordinar la dirección y la fecha de entrega.',
          'El costo de envío aplicable, si lo hubiera, se muestra antes de pagar. Los plazos son estimados y dependen de la capacidad de producción y del destino. Revisa tu pedido al recibirlo.',
        ],
      },
      {
        heading: '6. Devoluciones, piezas dañadas y garantía',
        paragraphs: [
          'Si tu pieza llega dañada o con un defecto de fabricación, escríbenos desde el formulario de contacto dentro de los 14 días posteriores a la entrega e incluye una foto. La reparamos o reponemos sin costo.',
          'Si el producto recibido no corresponde al pedido, contáctanos dentro de los 14 días para corregirlo.',
          'Una vez iniciada la producción de una pieza bajo pedido, no aceptamos devoluciones por cambio de opinión, salvo que la ley aplicable lo exija. Esto no afecta los derechos que la ley te reconoce como consumidor.',
          'Los reembolsos se realizan por el mismo medio de pago utilizado, una vez aprobada la devolución. El plazo para que se refleje depende del banco o del procesador de pagos.',
        ],
      },
      {
        heading: '7. Uso del sitio y propiedad intelectual',
        paragraphs: [
          'El contenido de blessedhome.us, incluidas marcas, textos, fotografías, ilustraciones y diseño, pertenece a Blessed Home o se usa con autorización. Puedes compartir enlaces a nuestras páginas, pero no reproducir, modificar ni usar comercialmente ese contenido sin permiso escrito.',
          'Te comprometes a usar el sitio de forma lícita y a no interferir con su funcionamiento o seguridad.',
        ],
      },
      {
        heading: '8. Límite de responsabilidad',
        paragraphs: [
          'Hacemos lo posible por mantener la información del sitio actualizada y correcta, pero no garantizamos que el sitio esté libre de errores o interrupciones. En la medida permitida por la ley, Blessed Home no responde por daños indirectos o incidentales derivados del uso del sitio.',
          'Nada en estos términos excluye ni limita los derechos que la ley de protección al consumidor te reconoce con carácter irrenunciable.',
        ],
      },
      {
        heading: '9. Cambios en los términos',
        paragraphs: [
          'Podemos actualizar estos términos para reflejar cambios en nuestros productos, procesos o requisitos legales. Los términos vigentes son los publicados en esta página en el momento de tu compra.',
        ],
      },
      {
        heading: '10. Ley aplicable',
        paragraphs: [
          'Estos términos se rigen por las leyes del Estado de Nevada, Estados Unidos, sin perjuicio de las normas de protección al consumidor que resulten aplicables en tu lugar de residencia.',
        ],
      },
    ],
    contactHeading: '¿Tienes preguntas?',
    contactText: 'Escríbenos desde el formulario de contacto y te respondemos a tu correo.',
  },

  privacy: {
    title: 'Política de privacidad',
    description: 'Cómo tratamos y protegemos tus datos personales en Blessed Home.',
    updated: 'Última actualización: 27 de diciembre de 2026',
    intro: 'En Blessed Home respetamos tu privacidad. Esta política explica qué datos recopilamos cuando visitas blessedhome.us, haces un pedido o nos escribes, y cómo los usamos.',
    sections: [
      {
        heading: '1. Responsable de tus datos',
        paragraphs: [
          'Blessed Home, con base en Las Vegas, Nevada, Estados Unidos, es responsable de los datos que recopila a través de blessedhome.us y de nuestra tienda en línea. Para consultas sobre privacidad, escríbenos desde el formulario de contacto.',
        ],
      },
      {
        heading: '2. Datos que recopilamos',
        items: [
          'Datos de pedido: nombre, apellido, correo electrónico, teléfono, dirección de entrega y facturación, y detalles del producto comprado.',
          'Datos de contacto: nombre, correo electrónico y el mensaje que nos envías a través del formulario.',
          'Datos técnicos: dirección IP, tipo de navegador, páginas visitadas y fecha y hora de acceso, que se registran automáticamente por razones de seguridad y funcionamiento.',
          'Preferencias: el idioma que eliges en el sitio y el contenido de tu bolsa de compra, que se guardan en tu navegador.',
        ],
      },
      {
        heading: '3. Para qué los usamos',
        items: [
          'Procesar tu pedido, cobrar el pago y coordinar la entrega.',
          'Responder tus mensajes y darte atención antes y después de la compra.',
          'Enviarte correos relacionados con tu pedido, como la confirmación y los avisos de entrega.',
          'Mantener la seguridad del sitio, prevenir fraudes y cumplir obligaciones legales.',
        ],
        paragraphs: ['No vendemos ni alquilamos tus datos personales ni los usamos para publicidad de terceros.'],
      },
      {
        heading: '4. Pagos',
        paragraphs: [
          'Los pagos con tarjeta se procesan a través de nuestro proveedor de pagos en la tienda en línea; no almacenamos los números completos de tarjeta en nuestros servidores. Los pagos por Zelle se realizan directamente desde tu banco siguiendo las instrucciones del checkout.',
        ],
      },
      {
        heading: '5. Con quién compartimos datos',
        paragraphs: [
          'Solo compartimos la información necesaria con proveedores que nos ayudan a operar: alojamiento del sitio y de la tienda, procesamiento de pagos, entrega y envío de correos electrónicos. Estos proveedores tratan los datos por cuenta nuestra y según nuestras instrucciones.',
          'También podemos divulgar información si la ley lo exige o para proteger nuestros derechos.',
        ],
      },
      {
        heading: '6. Cookies y almacenamiento local',
        paragraphs: [
          'Usamos cookies técnicas necesarias para mantener tu sesión, el carrito de compra y el proceso de pago, y almacenamiento local del navegador para recordar tu bolsa y tu idioma. No usamos cookies de publicidad propias. Puedes borrar o bloquear cookies desde tu navegador, aunque algunas funciones de compra podrían dejar de funcionar.',
        ],
      },
      {
        heading: '7. Cuánto tiempo los conservamos',
        paragraphs: [
          'Conservamos los datos de pedidos mientras sean necesarios para cumplir obligaciones legales, contables y fiscales. Los mensajes del formulario se guardan el tiempo necesario para atender tu consulta y luego se eliminan o archivan.',
        ],
      },
      {
        heading: '8. Tus derechos',
        paragraphs: [
          'Según la ley aplicable, puedes solicitar acceso a tus datos, corregirlos, actualizarlos o pedir su eliminación, así como oponerte a ciertos usos. Escríbenos desde el formulario de contacto indicando tu solicitud y el correo con el que compraste o escribiste; podemos pedirte información razonable para verificar tu identidad.',
          'Si resides en California u otra jurisdicción con leyes específicas de privacidad, también puedes ejercer los derechos que esas leyes te reconocen, incluido solicitar información sobre las categorías de datos compartidas. No discriminamos a quienes ejercen sus derechos de privacidad.',
        ],
      },
      {
        heading: '9. Seguridad',
        paragraphs: [
          'Usamos conexiones cifradas (HTTPS) y acceso restringido a la tienda y a los mensajes recibidos. Ningún método de transmisión o almacenamiento es completamente seguro, pero trabajamos para proteger tu información con medidas razonables.',
        ],
      },
      {
        heading: '10. Menores',
        paragraphs: [
          'El sitio está destinado a personas adultas. No recopilamos a sabiendas datos personales de menores de 13 años. Si crees que un menor nos envió datos, escríbenos y los eliminaremos.',
        ],
      },
      {
        heading: '11. Cambios en esta política',
        paragraphs: [
          'Podemos actualizar esta política; publicaremos la versión vigente en esta página con su fecha de actualización.',
        ],
      },
    ],
    contactHeading: '¿Tienes preguntas sobre tu privacidad?',
    contactText: 'Escríbenos desde el formulario de contacto y te respondemos a tu correo.',
  },

  shipping: {
    title: 'Envíos y devoluciones',
    description: 'Información sobre entrega, envíos, piezas dañadas y devoluciones de Blessed Home.',
    updated: 'Última actualización: 27 de diciembre de 2026',
    intro: 'Cada Cruz de Luz se prepara bajo pedido. Aquí explicamos cómo funciona la entrega y qué hacer si tu pieza llega con algún problema.',
    sections: [
      {
        heading: '1. Preparación del pedido',
        paragraphs: [
          'La producción de tu pieza comienza una vez confirmado el pago. Al confirmar la compra te escribimos para coordinar la entrega y confirmar la fecha según tu ubicación y nuestra capacidad de producción.',
        ],
      },
      {
        heading: '2. Dónde entregamos',
        paragraphs: [
          'Hacemos entrega local en el área de Las Vegas, Nevada, y realizamos envíos dentro de Estados Unidos. Si tienes dudas sobre la entrega en tu zona antes de comprar, escríbenos desde el formulario de contacto y te confirmamos.',
        ],
      },
      {
        heading: '3. Costos de envío',
        paragraphs: [
          'El costo de envío aplicable, si lo hubiera, se muestra en el checkout antes de pagar. El precio que ves al confirmar el pedido es el total a pagar.',
        ],
      },
      {
        heading: '4. Plazos de entrega',
        paragraphs: [
          'Los plazos son estimados y dependen de la capacidad de producción y del destino. Te confirmamos la fecha al coordinar la entrega. Si hay un retraso, te avisamos lo antes posible.',
        ],
      },
      {
        heading: '5. Recepción del paquete',
        paragraphs: [
          'Revisa el paquete cuando lo recibas. Si notas daños en el embalaje, indícalo al transportista si es posible y escríbenos dentro de los 14 días posteriores a la entrega.',
        ],
      },
      {
        heading: '6. Piezas dañadas o defectuosas',
        paragraphs: [
          'Si tu Cruz de Luz llega dañada o con un defecto de fabricación, envíanos una foto y tu número de pedido desde el formulario de contacto dentro de los 14 días posteriores a la entrega. La reparamos o reponemos sin costo.',
        ],
      },
      {
        heading: '7. Producto incorrecto',
        paragraphs: [
          'Si recibes un producto distinto al que pediste, contáctanos dentro de los 14 días para coordinarlo y enviarte el correcto.',
        ],
      },
      {
        heading: '8. Cancelaciones y devoluciones',
        items: [
          'Puedes cancelar sin costo antes de que iniciemos la producción de tu pieza. Escríbenos cuanto antes con tu número de pedido.',
          'Una vez iniciada la producción de una pieza bajo pedido, no aceptamos devoluciones por cambio de opinión, salvo que la ley aplicable lo exija.',
          'Si la ley de tu estado permite devolver un producto en un plazo determinado, haremos valer ese derecho.',
        ],
      },
      {
        heading: '9. Reembolsos',
        paragraphs: [
          'Cuando corresponda un reembolso, lo hacemos por el mismo medio de pago utilizado. El dinero puede tardar algunos días hábiles en reflejarse según el banco o el procesador de pagos.',
        ],
      },
      {
        heading: '10. Cómo solicitarlo',
        paragraphs: [
          'Escríbenos desde el formulario de contacto de este sitio con tu nombre, número de pedido, una descripción del problema y fotos si aplica. Te respondemos a tu correo con los pasos a seguir.',
        ],
      },
    ],
    contactHeading: '¿Tienes dudas sobre tu entrega?',
    contactText: 'Escríbenos desde el formulario de contacto con tu número de pedido y te ayudamos.',
  },
};

const en: Record<LegalDocKey, LegalDocument> = {
  terms: {
    title: 'Terms and conditions',
    description: 'Purchase and use terms for Blessed Home.',
    updated: 'Last updated: December 27, 2026',
    intro: 'These terms govern the use of blessedhome.us and purchases of Blessed Home products made through our online store. By using this site or completing a purchase, you accept these terms.',
    sections: [
      {
        heading: '1. Who we are',
        paragraphs: [
          'Blessed Home is a Christian home decor shop based in Las Vegas, Nevada, United States. For any questions, you can reach us through the contact form on this site.',
        ],
      },
      {
        heading: '2. Products',
        paragraphs: [
          'Products are shown on blessedhome.us with the information and photographs available at each time. Photographs are representative: color and appearance may vary slightly depending on your screen, the lighting and the characteristics of each piece.',
          'Every piece is made to order. Availability may vary based on our production capacity.',
        ],
      },
      {
        heading: '3. Prices and payment',
        paragraphs: [
          'Prices are shown in United States dollars (USD) and are those in effect at the time you place your order.',
          'Payment is made at checkout in our store’s secure checkout, by card or Zelle. Your order is confirmed once payment is approved. We do not store your card details.',
        ],
      },
      {
        heading: '4. Order confirmation and production',
        paragraphs: [
          'Once your payment is confirmed, we start producing your piece. We email you at the address provided with your order to arrange delivery based on your location and our production capacity.',
          'You can cancel at no cost before production starts. To do so, write to us as soon as possible through the contact form with your order number.',
          'We reserve the right to cancel an order due to lack of stock, an obvious pricing error or suspected fraud. In that case we refund the amount paid.',
        ],
      },
      {
        heading: '5. Shipping and delivery',
        paragraphs: [
          'We offer local delivery in Las Vegas, Nevada, and ship within the United States. Once your purchase is confirmed, we contact you to arrange the delivery address and date.',
          'Any applicable shipping cost is shown before you pay. Delivery times are estimates and depend on production capacity and destination. Please inspect your order when it arrives.',
        ],
      },
      {
        heading: '6. Returns, damaged pieces and warranty',
        paragraphs: [
          'If your piece arrives damaged or with a manufacturing defect, write to us through the contact form within 14 days of delivery and include a photo. We will repair or replace it at no cost.',
          'If the product you received does not match your order, contact us within 14 days so we can make it right.',
          'Once production of a made-to-order piece has started, we do not accept returns for change of mind, unless required by applicable law. This does not affect your statutory rights as a consumer.',
          'Refunds are issued through the original payment method once the return is approved. The time it takes to appear depends on your bank or payment processor.',
        ],
      },
      {
        heading: '7. Use of the site and intellectual property',
        paragraphs: [
          'The content of blessedhome.us, including trademarks, text, photographs, illustrations and design, belongs to Blessed Home or is used with permission. You may share links to our pages, but you may not reproduce, modify or commercially use that content without written permission.',
          'You agree to use the site lawfully and not to interfere with its operation or security.',
        ],
      },
      {
        heading: '8. Limitation of liability',
        paragraphs: [
          'We work to keep the information on this site accurate and up to date, but we do not guarantee that the site will be free of errors or interruptions. To the extent permitted by law, Blessed Home is not liable for indirect or incidental damages arising from the use of the site.',
          'Nothing in these terms excludes or limits any rights that consumer protection law grants you and that cannot be waived.',
        ],
      },
      {
        heading: '9. Changes to these terms',
        paragraphs: [
          'We may update these terms to reflect changes in our products, processes or legal requirements. The terms in effect are those published on this page at the time of your purchase.',
        ],
      },
      {
        heading: '10. Governing law',
        paragraphs: [
          'These terms are governed by the laws of the State of Nevada, United States, without prejudice to consumer protection rules that may apply where you live.',
        ],
      },
    ],
    contactHeading: 'Questions?',
    contactText: 'Write to us through the contact form and we’ll reply to your email.',
  },

  privacy: {
    title: 'Privacy policy',
    description: 'How Blessed Home handles and protects your personal data.',
    updated: 'Last updated: December 27, 2026',
    intro: 'At Blessed Home we respect your privacy. This policy explains what data we collect when you visit blessedhome.us, place an order or write to us, and how we use it.',
    sections: [
      {
        heading: '1. Who is responsible for your data',
        paragraphs: [
          'Blessed Home, based in Las Vegas, Nevada, United States, is responsible for the data it collects through blessedhome.us and our online store. For privacy questions, write to us through the contact form.',
        ],
      },
      {
        heading: '2. Data we collect',
        items: [
          'Order data: first and last name, email address, phone number, shipping and billing address, and details of the product purchased.',
          'Contact data: your name, email address and the message you send us through the form.',
          'Technical data: IP address, browser type, pages visited and the date and time of access, which are logged automatically for security and operational reasons.',
          'Preferences: the language you choose on the site and the contents of your shopping bag, which are stored in your browser.',
        ],
      },
      {
        heading: '3. How we use it',
        items: [
          'To process your order, collect payment and arrange delivery.',
          'To reply to your messages and support you before and after your purchase.',
          'To send you emails related to your order, such as confirmation and delivery notices.',
          'To keep the site secure, prevent fraud and comply with legal obligations.',
        ],
        paragraphs: ['We do not sell or rent your personal data or use it for third-party advertising.'],
      },
      {
        heading: '4. Payments',
        paragraphs: [
          'Card payments are processed by our payment provider in the online store; we do not store full card numbers on our servers. Zelle payments are made directly from your bank following the instructions at checkout.',
        ],
      },
      {
        heading: '5. Who we share data with',
        paragraphs: [
          'We only share the information needed with providers that help us operate: site and store hosting, payment processing, delivery and email delivery. These providers process data on our behalf and according to our instructions.',
          'We may also disclose information if required by law or to protect our rights.',
        ],
      },
      {
        heading: '6. Cookies and local storage',
        paragraphs: [
          'We use technical cookies needed to keep your session, shopping cart and checkout working, and browser local storage to remember your bag and language. We do not use our own advertising cookies. You can clear or block cookies in your browser, although some shopping features may stop working.',
        ],
      },
      {
        heading: '7. How long we keep it',
        paragraphs: [
          'We keep order data for as long as needed to meet legal, accounting and tax obligations. Contact form messages are kept for as long as needed to handle your inquiry and are then deleted or archived.',
        ],
      },
      {
        heading: '8. Your rights',
        paragraphs: [
          'Under applicable law, you may request access to your data, correct or update it, request its deletion and object to certain uses. Write to us through the contact form stating your request and the email address you used to buy or write to us; we may ask for reasonable information to verify your identity.',
          'If you live in California or another jurisdiction with specific privacy laws, you may also exercise the rights those laws grant you, including requesting information about the categories of data shared. We do not discriminate against people who exercise their privacy rights.',
        ],
      },
      {
        heading: '9. Security',
        paragraphs: [
          'We use encrypted connections (HTTPS) and restrict access to the store and to received messages. No method of transmission or storage is completely secure, but we work to protect your information with reasonable measures.',
        ],
      },
      {
        heading: '10. Minors',
        paragraphs: [
          'This site is intended for adults. We do not knowingly collect personal data from children under 13. If you believe a minor has sent us data, write to us and we will delete it.',
        ],
      },
      {
        heading: '11. Changes to this policy',
        paragraphs: [
          'We may update this policy; the current version will be posted on this page with its update date.',
        ],
      },
    ],
    contactHeading: 'Questions about your privacy?',
    contactText: 'Write to us through the contact form and we’ll reply to your email.',
  },

  shipping: {
    title: 'Shipping and returns',
    description: 'Delivery, shipping, damaged pieces and returns information for Blessed Home.',
    updated: 'Last updated: December 27, 2026',
    intro: 'Every Divine Light is made to order. Here is how delivery works and what to do if your piece arrives with a problem.',
    sections: [
      {
        heading: '1. Preparing your order',
        paragraphs: [
          'Production of your piece starts once payment is confirmed. When your purchase is confirmed, we email you to arrange delivery and confirm the date based on your location and our production capacity.',
        ],
      },
      {
        heading: '2. Where we deliver',
        paragraphs: [
          'We offer local delivery in the Las Vegas, Nevada area and ship within the United States. If you are unsure about delivery to your area before buying, write to us through the contact form and we will confirm.',
        ],
      },
      {
        heading: '3. Shipping costs',
        paragraphs: [
          'Any applicable shipping cost is shown at checkout before you pay. The price you see when confirming your order is the total amount due.',
        ],
      },
      {
        heading: '4. Delivery times',
        paragraphs: [
          'Delivery times are estimates and depend on production capacity and destination. We confirm the date when arranging delivery. If there is a delay, we let you know as soon as possible.',
        ],
      },
      {
        heading: '5. Receiving your package',
        paragraphs: [
          'Inspect the package when it arrives. If you notice damage to the packaging, report it to the carrier if possible and write to us within 14 days of delivery.',
        ],
      },
      {
        heading: '6. Damaged or defective pieces',
        paragraphs: [
          'If your Divine Light arrives damaged or with a manufacturing defect, send us a photo and your order number through the contact form within 14 days of delivery. We will repair or replace it at no cost.',
        ],
      },
      {
        heading: '7. Wrong product',
        paragraphs: [
          'If you receive a different product than the one you ordered, contact us within 14 days so we can arrange it and send you the correct one.',
        ],
      },
      {
        heading: '8. Cancellations and returns',
        items: [
          'You can cancel at no cost before we start producing your piece. Write to us as soon as possible with your order number.',
          'Once production of a made-to-order piece has started, we do not accept returns for change of mind, unless required by applicable law.',
          'If the law of your state allows returns within a certain period, we will honor that right.',
        ],
      },
      {
        heading: '9. Refunds',
        paragraphs: [
          'When a refund is due, we issue it through the original payment method. It may take a few business days to appear depending on your bank or payment processor.',
        ],
      },
      {
        heading: '10. How to request help',
        paragraphs: [
          'Write to us through the contact form on this site with your name, order number, a description of the issue and photos if applicable. We will reply to your email with the next steps.',
        ],
      },
    ],
    contactHeading: 'Questions about your delivery?',
    contactText: 'Write to us through the contact form with your order number and we’ll help.',
  },
};

export const legalDocs: Record<Locale, Record<LegalDocKey, LegalDocument>> = { es, en };
