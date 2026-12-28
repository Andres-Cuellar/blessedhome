import type { Locale } from '../i18n';

const media = import.meta.glob<string>('../assets/media/divine-light*.*', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const divineLightVideo = media['../assets/media/divine-light.mp4'];
export const divineLightPoster = media['../assets/media/divine-light-poster.webp'];

export function divineLightCaptions(locale: Locale) {
  return media[`../assets/media/divine-light-${locale}.vtt`];
}
