import type { Locale } from '../i18n';

type Localized = Record<Locale, string>;

export interface LiveInfo {
  price: number;
  regularPrice: number;
  onSale: boolean;
  inStock: boolean;
  purchasable: boolean;
}

export interface Product {
  sku: string;
  wooId: number | null;
  slug: Localized;
  name: Localized;
  phrase: Localized;
  description: Localized;
  alt: Localized;
  pilotPrice: number;
  live?: LiveInfo;
  /** Local art key ("cruz-de-luz", "holy-cross", …). Empty for products that only exist in WooCommerce. */
  image: string;
  /** True when the art is real product photography, so the "Concept illustration" label is not shown. */
  photo?: boolean;
  /** WooCommerce product image, used when there is no local editorial art. */
  imageUrl?: string;
  /** WooCommerce product slug, used to recognize product links coming from WordPress. */
  wooSlug?: string;
  status: 'validation';
  type: 'standard' | 'personalized';
  variants: readonly [];
}

const entries: Omit<Product, 'status' | 'variants'>[] = [
  {
    sku: 'BH-001', wooId: 13, slug: { es: 'cruz-de-luz', en: 'divine-light' },
    name: { es: 'Cruz de Luz', en: 'Divine Light' },
    phrase: { es: 'Apagas la luz… y aparece Él.', en: 'Turn off the light… and see His silhouette.' },
    description: { es: 'Una cruz luminosa de pared que, al encenderse, proyecta la silueta de Jesús sobre la pared.', en: 'A lighted wall cross that, when switched on, projects the silhouette of Jesus onto the wall.' },
    alt: { es: 'Cruz de Luz encendida en una pared, proyectando la silueta de Jesús con los brazos abiertos', en: 'Divine Light lit on a wall, projecting the silhouette of Jesus with open arms' },
    pilotPrice: 39, image: 'cruz-de-luz', photo: true, type: 'standard',
  },
  {
    sku: 'BH-002', wooId: 15, slug: { es: 'cruz-rostro', en: 'holy-cross' },
    name: { es: 'Cruz Rostro de Cristo', en: 'Holy Cross' },
    phrase: { es: 'Su mirada en tu hogar.', en: 'His gaze in your home.' },
    description: { es: 'Una cruz de pared con el rostro de Cristo para darle un lugar especial a tu fe.', en: 'A wall cross bearing the face of Christ, to give your faith a special place at home.' },
    alt: { es: 'Referencia conceptual de una cruz con el rostro de Cristo', en: 'Concept illustration of a cross bearing the face of Christ' },
    pilotPrice: 29, image: 'holy-cross', type: 'standard',
  },
  {
    sku: 'BH-003', wooId: 16, slug: { es: 'cruz-jesus', en: 'jesus-signature' },
    name: { es: 'Cruz Jesús', en: 'Jesus Signature' },
    phrase: { es: 'Su nombre en forma de cruz.', en: 'His name, shaped into a cross.' },
    description: { es: 'Una cruz de sobremesa formada con el nombre de Jesús.', en: 'A tabletop cross formed from the name of Jesus.' },
    alt: { es: 'Referencia conceptual de una cruz decorativa de sobremesa', en: 'Concept illustration of a decorative tabletop cross' },
    pilotPrice: 18, image: 'jesus-signature', type: 'standard',
  },
  {
    sku: 'BH-004', wooId: 14, slug: { es: 'virgen-rosario', en: 'holy-mother' },
    name: { es: 'Virgen porta-rosario', en: 'Holy Mother' },
    phrase: { es: 'Un lugar especial para tu rosario.', en: 'A special place for your rosary.' },
    description: { es: 'Un santuario minimalista para colocar tu rosario.', en: 'A minimalist shrine with a place to keep your rosary.' },
    alt: { es: 'Referencia conceptual de un santuario con la Virgen', en: 'Concept illustration of a shrine with the Virgin Mary' },
    pilotPrice: 35, image: 'holy-mother', type: 'standard',
  },
];

/** Editorial catalogue. Commerce data (price, stock, availability and extra products) is loaded from WooCommerce. */
export const products: Product[] = entries.map((product) => ({
  ...product, variants: [], status: 'validation',
}));

export function imageSet(image: string) {
  const base = `/images/${image}`;
  return {
    src: `${base}-480.webp`,
    srcSet: [480, 768, 1200].map((width) => `${base}-${width}.webp ${width}w`).join(', '),
  };
}
