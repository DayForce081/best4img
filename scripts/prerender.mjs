#!/usr/bin/env node
/**
 * Post-build prerender: emit static HTML per locale/route with correct
 * <title>, meta description, canonical, hreflang, OG tags, JSON-LD,
 * and textual SEO body content inside #root for non-JS crawlers.
 * The SPA client still mounts with createRoot (replaces #root children).
 */
import fs from 'node:fs';
import path from 'node:path';
import { LOCALES, STATIC_ROUTES, locFor } from './generate-sitemap.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(root, 'dist');
const examples = JSON.parse(fs.readFileSync(path.join(root, 'src/data/compressionExamples.json'), 'utf8'));

function compressionExamplesHtml(route, locale) {
  if (route !== 'compress') return '';
  const copy = examples.copy[locale] ?? examples.copy.en;
  const size = (bytes) => bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MiB`
    : `${(bytes / 1024).toFixed(1)} KiB`;
  const items = Object.entries(examples.cases).map(([format, sample]) => {
    const percent = ((1 - sample.compressedBytes / sample.originalBytes) * 100).toFixed(1);
    return `<li>${format.toUpperCase()} · ${sample.width} × ${sample.height} · ${size(sample.originalBytes)} → ${size(sample.compressedBytes)} (−${percent}%)</li>`;
  }).join('');
  return `<section><h2>${escapeHtml(copy.examples)}</h2><ul>${items}</ul></section>`;
}
const ORIGIN = 'https://best4img.com';

function hrefLang(locale) {
  switch (locale) {
    case 'zh': return 'zh-Hans';
    case 'zh-tw': return 'zh-Hant';
    default: return locale;
  }
}

function docLang(locale) {
  switch (locale) {
    case 'zh': return 'zh-CN';
    case 'zh-tw': return 'zh-TW';
    default: return locale;
  }
}

function loadLocale(locale) {
  const p = path.join(root, 'src/locales', `${locale}.json`);
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function seoFor(data, route) {
  const key = route || 'home';
  const pages = data.seoPages || {};
  const hit = pages[key];
  if (hit) return hit;
  // guides/:slug
  if (route.startsWith('guides/')) {
    const slug = route.slice('guides/'.length);
    const article = data.guides?.articles?.find((a) => a.slug === slug);
    if (article) {
      return { title: `${article.title} | BEST4IMG`, description: article.summary };
    }
  }
  return data.site?.seo || pages.home || {
    title: 'BEST4IMG',
    description: 'Local image tools in your browser.',
  };
}

function absHref(href, locale) {
  if (/^(https?:)?\/\//.test(href) || href.startsWith('/')) return href;
  return `/${locale}/${href}/`;
}

function homeLinksHtml(data, locale) {
  const pages = data.seoPages || {};
  const label = (route) => {
    const t = pages[route]?.title || route;
    return t.replace(/ \| BEST4IMG$/, '');
  };
  const homeTools = (data.home?.tools || []).map((t) => ({ href: t.href, label: t.title }));
  const seen = new Set(homeTools.map((t) => t.href));
  const extra = [
    'convert/webp-to-jpg', 'convert/png-to-jpg', 'convert/jpg-to-png', 'convert/jpg-to-webp',
    'convert/png-to-webp', 'convert/webp-to-png', 'convert/image-to-webp',
    'convert/heic-to-jpg', 'convert/heic-to-png', 'compress/jpg', 'compress/png', 'compress/webp',
    'gif-trim', 'guides',
  ].filter((r) => !seen.has(r)).map((r) => ({ href: r, label: label(r) }));
  const guides = (data.guides?.articles || []).map((a) => ({ href: `guides/${a.slug}`, label: a.title }));
  const li = (items) => items.map((r) => `<li><a href="${escapeHtml(absHref(r.href, locale))}">${escapeHtml(r.label)}</a></li>`).join('');
  const isZh = locale.startsWith('zh');
  const toolsTitle = isZh ? '全部工具' : 'All tools';
  const guidesTitle = isZh ? '教程' : 'Guides';
  return `<h2>${toolsTitle}</h2><ul>${li([...homeTools, ...extra])}</ul>` + (guides.length ? `<h2>${guidesTitle}</h2><ul>${li(guides)}</ul>` : '');
}

function toolSeoHtml(data, route, locale = 'en') {
  if (route === '') {
    const home = data.home || {};
    const title = home.title || seoFor(data, route).title;
    const sub = home.subtitle || seoFor(data, route).description;
    return `<main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(sub)}</p>${homeLinksHtml(data, locale)}</main>`;
  }
  const block = data.toolSeo?.[route] || data.toolSeo?.[route.replace(/^convert\/heic-to-(jpg|png)$/, 'convert-heic')];
  if (!block) {
    const title = seoFor(data, route).title;
    const desc = seoFor(data, route).description;
    return `<main><h1>${escapeHtml(title.replace(/ \| BEST4IMG$/, ''))}</h1><p>${escapeHtml(desc)}</p></main>`;
  }
  const related = (block.related || [])
    .map((r) => `<li><a href="${escapeHtml(absHref(r.href, locale))}">${escapeHtml(r.label)}</a></li>`)
    .join('');
  return `
<main>
  <h1>${escapeHtml(seoFor(data, route).title.replace(/ \| BEST4IMG$/, ''))}</h1>
  <p>${escapeHtml(seoFor(data, route).description)}</p>
  ${compressionExamplesHtml(route, locale)}
  ${related ? `<h2>${escapeHtml(block.relatedTitle)}</h2><ul>${related}</ul>` : ''}
</main>`;
}

function jsonLd(data, locale, route, canonical, title, description) {
  const graphs = [
    {
      '@type': 'WebApplication',
      name: 'BEST4IMG',
      url: canonical,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description,
    },
  ];
  const block = data.toolSeo?.[route];
  return {
    '@context': 'https://schema.org',
    '@graph': graphs,
  };
}

function inject(template, { lang, title, description, canonical, locale, route, bodyHtml, jsonLdObj }) {
  let html = template;

  html = html.replace(/<html[^>]*>/, `<html lang="${lang}">`);
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);

  if (/<meta\s+name="description"[^>]*>/i.test(html)) {
    html = html.replace(
      /<meta\s+name="description"[^>]*>/i,
      `<meta name="description" content="${escapeHtml(description)}" />`,
    );
  } else {
    html = html.replace(
      '</head>',
      `  <meta name="description" content="${escapeHtml(description)}" />\n  </head>`,
    );
  }

  const alternate = LOCALES.map(
    (l) =>
      `  <link rel="alternate" hreflang="${hrefLang(l)}" href="${locFor(l, route)}" />`,
  ).join('\n');
  const headExtras = [
    `  <link rel="canonical" href="${canonical}" />`,
    alternate,
    `  <link rel="alternate" hreflang="x-default" href="${locFor('en', route)}" />`,
    `  <meta property="og:type" content="website" />`,
    `  <meta property="og:site_name" content="BEST4IMG" />`,
    `  <meta property="og:title" content="${escapeHtml(title)}" />`,
    `  <meta property="og:description" content="${escapeHtml(description)}" />`,
    `  <meta property="og:url" content="${canonical}" />`,
    `  <meta name="twitter:card" content="summary_large_image" />`,
    `  <meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `  <meta name="twitter:description" content="${escapeHtml(description)}" />`,
    // Google Search Console: replace CONTENT with the meta tag value from Search Console if you verify by HTML tag instead of DNS.
    `  <!-- google-site-verification: <meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" /> -->`,
    `  <script type="application/ld+json">${JSON.stringify(jsonLdObj)}</script>`,
  ].join('\n');

  html = html.replace('</head>', `${headExtras}\n</head>`);

  html = html.replace(
    /<div id="root"><\/div>/,
    `<div id="root">${bodyHtml}</div>`,
  );

  return html;
}

function outPath(locale, route) {
  if (!route) return path.join(dist, locale, 'index.html');
  return path.join(dist, locale, route, 'index.html');
}

function main() {
  if (!fs.existsSync(dist)) {
    console.error('dist/ missing — run vite build first');
    process.exit(1);
  }
  const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  const localeData = Object.fromEntries(LOCALES.map((l) => [l, loadLocale(l)]));

  let count = 0;
  for (const locale of LOCALES) {
    const data = localeData[locale];
    for (const route of STATIC_ROUTES) {
      const { title, description } = seoFor(data, route);
      const canonical = locFor(locale, route);
      const bodyHtml = toolSeoHtml(
        // Prefer localized toolSeo; fall back to English for locales without it
        data.toolSeo ? data : localeData.en,
        route,
        locale,
      );
      // If current locale lacks toolSeo, merge English toolSeo for body/JSON-LD
      const dataForLd = data.toolSeo ? data : { ...data, toolSeo: localeData.en.toolSeo };
      const html = inject(template, {
        lang: docLang(locale),
        title,
        description,
        canonical,
        locale,
        route,
        bodyHtml,
        jsonLdObj: jsonLd(dataForLd, locale, route, canonical, title, description),
      });
      const file = outPath(locale, route);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, html);
      count += 1;
    }
  }

  // Root index: keep SPA shell but point crawlers at English home meta
  const enHome = seoFor(localeData.en, '');
  const rootHtml = inject(template, {
    lang: 'en',
    title: enHome.title,
    description: enHome.description,
    canonical: `${ORIGIN}/en/`,
    locale: 'en',
    route: '',
    bodyHtml: toolSeoHtml(localeData.en, ''),
    jsonLdObj: jsonLd(localeData.en, 'en', '', `${ORIGIN}/en/`, enHome.title, enHome.description),
  });
  fs.writeFileSync(path.join(dist, 'index.html'), rootHtml);

  // 404.html for Cloudflare Pages (served with HTTP 404 for unknown paths)
  const notFound = localeData.en.notFound || {
    title: 'Page not found',
    body: 'This page does not exist.',
    home: 'Back to homepage',
  };
  const nfTitle = `${notFound.title} | BEST4IMG`;
  const nfDesc = notFound.body;
  const nfBody = `<main><h1>${escapeHtml(notFound.title)}</h1><p>${escapeHtml(notFound.body)}</p><p><a href="/en/">${escapeHtml(notFound.home)}</a></p></main>`;
  const nfHtml = inject(template, {
    lang: 'en',
    title: nfTitle,
    description: nfDesc,
    canonical: `${ORIGIN}/404`,
    locale: 'en',
    route: '404',
    bodyHtml: nfBody,
    jsonLdObj: { '@context': 'https://schema.org', '@type': 'WebPage', name: nfTitle },
  });
  fs.writeFileSync(path.join(dist, '404.html'), nfHtml);

  // Copy sitemap into dist (vite already copies public/, but regenerate to be sure)
  const sitemapSrc = path.join(root, 'public', 'sitemap.xml');
  if (fs.existsSync(sitemapSrc)) {
    fs.copyFileSync(sitemapSrc, path.join(dist, 'sitemap.xml'));
  }

  console.log(`Prerendered ${count} locale routes + root index + 404.html`);
}

main();
