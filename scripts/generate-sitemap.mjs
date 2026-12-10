#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ORIGIN = 'https://best4img.com';

export const LOCALES = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'ko', 'zh', 'zh-tw'];

// Paths without locale prefix. Keep in sync with App.tsx routes (no :slug params expanded here except guides).
export const STATIC_ROUTES = [
  '',
  'compress',
  'compress/svg',
  'compress/jpg',
  'compress/png',
  'compress/webp',
  'resize',
  'resize/by-percentage',
  'resize/by-longest-side',
  'resize/gif',
  'gif-trim',
  'crop',
  'crop/gif',
  'avatar-crop',
  'id-photo-crop',
  'glitch-image',
  'glitch-gif',
  'rotate',
  'convert',
  'convert/image-to-jpg',
  'convert/image-to-png',
  'convert/image-to-webp',
  'convert/webp-to-jpg',
  'convert/png-to-jpg',
  'convert/jpg-to-png',
  'convert/jpg-to-webp',
  'convert/png-to-webp',
  'convert/webp-to-png',
  'convert/heic-to-jpg',
  'convert/heic-to-png',
  'convert-heic',
  'watermark',
  'base64',
  'pixel-art',
  'color-palette',
  'gif-compress',
  'images-to-gif',
  'merge-images',
  'about',
  'terms',
  'privacy',
  'contact',
  'guides',
  'guides/jpg-vs-png-vs-webp',
  'guides/compress-images-for-core-web-vitals',
  'guides/understanding-heic-and-converting-iphone-photos',
  'guides/social-media-avatar-and-id-photo-dimensions',
  'guides/how-to-optimize-animated-gifs',
  'guides/when-to-use-base64-images',
];

export const PRIORITY = {
  '': 1.0,
  compress: 0.9,
  resize: 0.9,
  crop: 0.9,
  convert: 0.9,
  'convert-heic': 0.9,
  guides: 0.9,
  about: 0.5,
  terms: 0.5,
  privacy: 0.5,
  contact: 0.5,
};

function priorityFor(route) {
  if (PRIORITY[route] != null) return PRIORITY[route];
  if (route.startsWith('convert/')) return 0.8;
  if (route.startsWith('compress/')) return 0.8;
  if (route.startsWith('guides/')) return 0.8;
  if (route.startsWith('resize/') || route.startsWith('crop/')) return 0.7;
  return 0.75;
}

export function locFor(locale, route) {
  // Cloudflare Pages serves directory URLs with a trailing slash (no-slash URLs 308 to it),
  // so canonical, hreflang and sitemap all use the trailing-slash form.
  return route ? `${ORIGIN}/${locale}/${route}/` : `${ORIGIN}/${locale}/`;
}

function build() {
  const urls = [];
  for (const locale of LOCALES) {
    for (const route of STATIC_ROUTES) {
      // Full locale coverage for all routes (previously almost English-only).
      const pri = locale === 'en' ? priorityFor(route) : Math.min(priorityFor(route), 0.8);
      urls.push(`  <url><loc>${locFor(locale, route)}</loc><priority>${pri.toFixed(1)}</priority></url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

const out = path.join(root, 'public', 'sitemap.xml');
fs.writeFileSync(out, build());
console.log('Wrote', out, 'urls:', LOCALES.length * STATIC_ROUTES.length);

// Also used by prerender when imported - only write when run directly
