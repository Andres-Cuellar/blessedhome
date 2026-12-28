import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { copy, Locale } from '../i18n';

interface Slide {
  sku: string;
  name: string;
  phrase: string;
  price: string;
  isPilot: boolean;
  soldOut: boolean;
  alt: string;
  artLabel?: string;
  src: string;
  art: string;
  thumb: string;
  srcSet: string;
  href: string;
  action: string;
  bagId?: number;
  actionHref: string;
}

const position = (index: number, active: number, size: number) =>
  (index - active + size + 2) % size - 2;

type CarouselLabels = Pick<(typeof copy)[Locale], 'collection' | 'prev' | 'next' | 'pause' | 'play' | 'pilot' | 'details'>;

export default function HeroProductCarousel({ slides, locale, labels: t, headline, value, demoLabel }: {
  slides: Slide[];
  locale: Locale;
  labels: CarouselLabels;
  headline: string;
  value: string;
  demoLabel?: string;
}) {
  const [indices, setIndices] = useState({ active: 0, previous: 0 });
  const [playing, setPlaying] = useState(true);
  const [ambient, setAmbient] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const root = useRef<HTMLElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number; dragging: boolean } | null>(null);
  const swipedAt = useRef(Number.NEGATIVE_INFINITY);
  const [direction, setDirection] = useState(1);
  const count = slides.length;
  const slide = slides[indices.active];

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReduced(preference.matches);
    updatePreference();
    preference.addEventListener('change', updatePreference);

    const requested = new URLSearchParams(location.search).get('product');
    const index = slides.findIndex(({ sku }) => sku === requested);
    if (index >= 0) {
      setIndices({ active: index, previous: index });
      setPlaying(false);
    }
    return () => preference.removeEventListener('change', updatePreference);
  }, [slides]);

  useEffect(() => {
    if (!playing || reduced || ambient) return;
    const timer = window.setInterval(() => {
      const hovering = matchMedia('(hover: hover)').matches && root.current?.matches(':hover');
      if (document.hidden || hovering || root.current?.matches(':focus-within')) return;
      setIndices(({ active }) => ({ active: (active + 1) % count, previous: active }));
    }, 5000);
    return () => window.clearInterval(timer);
  }, [count, playing, reduced, ambient]);

  useEffect(() => {
    document.querySelectorAll<HTMLAnchorElement>('[data-carry-product]').forEach((link) => {
      const target = new URL(link.href);
      target.searchParams.set('product', slide.sku);
      link.href = target.href;
    });
  }, [slide.sku]);

  function select(index: number) {
    const next = (index + count) % count;
    setPlaying(false);
    setDirection(Math.sign(index < 0 ? -1 : index >= count ? 1 : position(next, indices.active, count)) || 1);
    setIndices(({ active }) => ({ active: next, previous: active }));
    setAnnouncement(`${slides[next].name} (${next + 1}/${count})`);
  }

  function cancelDrag(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current && pointer.current.id !== event.pointerId) return;
    pointer.current = null;
    delete event.currentTarget.dataset.dragging;
    event.currentTarget.style.removeProperty('--drag');
  }

  return (
    <section className="carousel" data-scene={indices.active} data-view={ambient ? "ambient" : "studio"} ref={root} aria-label={t.collection} aria-roledescription={locale === 'es' ? 'carrusel' : 'carousel'}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        select(indices.active + (event.key === 'ArrowLeft' ? -1 : 1));
      }}>
      <div className="carousel-stage"
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty('--parallax-x');
          event.currentTarget.style.removeProperty('--parallax-y');
          if (!pointer.current?.dragging) pointer.current = null;
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
        }}
        onPointerMove={(event) => {
          const start = pointer.current;
          if (!start && !reduced && event.pointerType === 'mouse') {
            const bounds = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty('--parallax-x', `${(event.clientX - bounds.left - bounds.width / 2) * .038}px`);
            event.currentTarget.style.setProperty('--parallax-y', `${(event.clientY - bounds.top - bounds.height / 2) * .028}px`);
          }
          if (!start || start.id !== event.pointerId) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (!start.dragging && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
            pointer.current = null;
            return;
          }
          if (!start.dragging && Math.abs(dx) > 9) {
            start.dragging = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            setPlaying(false);
          }
          if (!start.dragging) return;
          event.currentTarget.dataset.dragging = 'true';
          event.currentTarget.style.setProperty('--drag', `${Math.max(-140, Math.min(140, dx * .68))}px`);
        }}
        onPointerCancel={cancelDrag}
        onLostPointerCapture={cancelDrag}
        onPointerUp={(event) => {
          const start = pointer.current;
          cancelDrag(event);
          if (!start) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (start.dragging) swipedAt.current = performance.now();
          if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
            swipedAt.current = performance.now();
            select(indices.active + (dx < 0 ? 1 : -1));
          }
        }}>
        <div className="stage-arch" aria-hidden="true" />
        <div className="stage-light" aria-hidden="true" />
        {slides.map((item, index) => {
          const offset = position(index, indices.active, count);
          const previous = position(index, indices.previous, count);
          return (
            <button type="button" className="carousel-slide" key={item.sku}
              data-offset={offset} data-wrap={Math.abs(offset - previous) > 2}
              tabIndex={-1} aria-hidden="true"
              aria-label={item.name}
              onClick={() => { if (offset && performance.now() - swipedAt.current > 400) select(index); }}>
              <img className="room-art" src={item.src} srcSet={item.srcSet || undefined} sizes="(min-width: 900px) 55vw, 100vw"
                alt="" width="480" height="480" draggable={false}
                loading="lazy" fetchPriority="low" decoding="async" />
              <span className="object-layer">
                <img className="object-art" src={item.art} alt="" width="640" height="640" draggable={false}
                  loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : undefined} decoding="async" />
              </span>
            </button>
          );
        })}
        {slide.artLabel && <span className="art-label">{slide.artLabel}</span>}
      </div>
      <div className="hero-intro">
        <h1>{headline}</h1>
        <p>{value}</p>
      </div>
      <div className="carousel-controls">
        <p className="scene-index" aria-hidden="true"><strong>{String(indices.active + 1).padStart(2, '0')}</strong><span />{String(count).padStart(2, '0')}</p>
        <button type="button" className="round" aria-label={t.prev} onClick={() => select(indices.active - 1)}>‹</button>
        <div className="dots">
          {slides.map((item, index) => (
            <button key={item.sku} type="button" aria-label={item.name}
              aria-current={index === indices.active ? 'true' : undefined} onClick={() => select(index)}>
              <img src={item.thumb} alt="" width="42" height="42" loading="lazy" draggable={false} />
            </button>
          ))}
        </div>
        <button type="button" className="round" aria-label={t.next} onClick={() => select(indices.active + 1)}>›</button>
        {!reduced && <button type="button" className="play round" aria-label={playing ? t.pause : t.play}
          onClick={() => setPlaying(!playing)}>
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <path d={playing ? 'M5 3v10M11 3v10' : 'm5 3 8 5-8 5z'}
              fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>}
      </div>
      <button type="button" className="scene-view" aria-pressed={ambient} onClick={() => setAmbient(!ambient)}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 3h18v18H3zM3 16l5-5 4 4 4-6 5 7"/><circle cx="8" cy="8" r="1"/></svg>
        {locale === 'es' ? 'Ver en ambiente' : 'View in a room'}
      </button>
      <span className="sr-only">{slide.alt}</span>
      <span className="sr-only" role="status">{announcement}</span>
      <div className="hero-product">
        <div className="hero-details">
          <div className="hero-description" key={slide.sku} data-direction={direction}>
            <h2>{slide.name}</h2>
            <p>{slide.phrase}</p>
          </div>
          <p className="price"><strong>{slide.price}</strong>{slide.soldOut ? <small>{locale === 'es' ? 'Agotado' : 'Sold out'}</small> : slide.isPilot && <small>{t.pilot}</small>}</p>
        </div>
        {slide.bagId ? (
          <button className="cta" type="button" data-add-to-bag={slide.bagId}>{slide.action}<span aria-hidden="true">→</span></button>
        ) : slide.soldOut ? (
          <button className="cta" type="button" disabled>{slide.action}</button>
        ) : (
          <a className="cta" href={slide.actionHref}>{slide.action}<span aria-hidden="true">→</span></a>
        )}
        <div className="hero-product-links">
          <a className="text-link" href={slide.href}>{t.details}</a>
          {demoLabel && slide.sku === 'BH-001' && (
            <a className="demo-link" href="#about">{demoLabel}<span aria-hidden="true"> ↘</span></a>
          )}
        </div>
      </div>
    </section>
  );
}
