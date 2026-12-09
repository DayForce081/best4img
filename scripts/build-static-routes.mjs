import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

// Materialize the published route family for each supported locale. A
// production static server can then distinguish deep links from missing URLs.
const [sitemap, html, localeFiles] = await Promise.all([
  readFile('dist/sitemap.xml', 'utf8'),
  readFile('dist/index.html', 'utf8'),
  readdir('src/locales'),
]);
const locales = localeFiles
  .filter((name) => /^[a-z]{2}(?:-[a-z]{2})?\.json$/.test(name))
  .map((name) => name.slice(0, -5));
const routes = new Set();
for (const [, address] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const url = new URL(address);
  if (url.origin !== 'https://best4img.com' || url.search || url.hash) {
    throw new Error(`Unexpected sitemap URL: ${address}`);
  }
  const [, locale, ...parts] = url.pathname.replace(/\/$/, '').split('/');
  if (!locales.includes(locale) || !parts.every((part) => /^[a-z0-9-]+$/.test(part))) {
    throw new Error(`Unexpected sitemap path: ${url.pathname}`);
  }
  routes.add(parts.join('/'));
}
if (!routes.has('') || !routes.has('compress')) throw new Error('Sitemap is missing core routes');

for (const locale of locales) {
  for (const route of routes) {
    const suffix = route ? `/${route}` : '';
    const file = `dist/${locale}${suffix}.html`;
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
  }
}
console.log(`Wrote ${routes.size * locales.length} static route entry points.`);
