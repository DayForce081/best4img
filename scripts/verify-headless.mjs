#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const shots = '/workspace/best4img-seo-shots';
fs.mkdirSync(shots, { recursive: true });

function runChrome(args) {
  return new Promise((resolve, reject) => {
    const p = spawn('google-chrome', [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      ...args,
    ], { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d.toString(); });
    p.on('close', (code) => {
      if (code === 0) resolve(err);
      else reject(new Error('chrome exit ' + code + '\n' + err.slice(-2000)));
    });
  });
}

const pages = [
  ['http://127.0.0.1:4173/en/', path.join(shots, 'homepage-en.png')],
  ['http://127.0.0.1:4173/en/convert/webp-to-jpg/', path.join(shots, 'webp-to-jpg.png')],
  ['http://127.0.0.1:4173/en/convert-heic/', path.join(shots, 'convert-heic.png')],
];

for (const [url, out] of pages) {
  await runChrome([`--screenshot=${out}`, '--window-size=1280,900', url]);
  console.log('shot', out, fs.existsSync(out) ? fs.statSync(out).size : 0);
}

// Dump DOM + check for key strings after JS would run - headless dump-dom executes JS
for (const [url, label] of [
  ['http://127.0.0.1:4173/en/', 'home'],
  ['http://127.0.0.1:4173/en/convert/webp-to-jpg/', 'webp'],
  ['http://127.0.0.1:4173/en/compress/jpg/', 'compress-jpg'],
]) {
  const outFile = `/tmp/dom-${label}.html`;
  await runChrome([`--dump-dom`, url]).then((stderr) => {
    // dump-dom goes to stdout - need different approach
  }).catch(() => {});
}

// Proper dump-dom capturing stdout
function dumpDom(url) {
  return new Promise((resolve, reject) => {
    const p = spawn('google-chrome', [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--dump-dom',
      url,
    ], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    p.stdout.on('data', (d) => { out += d.toString(); });
    p.stderr.on('data', (d) => { err += d.toString(); });
    p.on('close', (code) => {
      if (code === 0) resolve(out);
      else reject(new Error(err.slice(-1500)));
    });
  });
}

for (const [url, label] of [
  ['http://127.0.0.1:4173/en/', 'home'],
  ['http://127.0.0.1:4173/en/convert/webp-to-jpg/', 'webp'],
  ['http://127.0.0.1:4173/en/compress/jpg/', 'compress-jpg'],
  ['http://127.0.0.1:4173/en/convert-heic/', 'heic'],
]) {
  const dom = await dumpDom(url);
  const hasRoot = dom.includes('id="root"') || dom.includes("id='root'");
  const hasContent =
    label === 'home' ? /BEST4IMG|Compress|Convert/i.test(dom) :
    label === 'webp' ? /WebP to JPG|Drop or/i.test(dom) :
    label === 'compress-jpg' ? /Compress JPG|Drop or/i.test(dom) :
    /HEIC|Drop or/i.test(dom);
  // After React mounts, prerender SEO content is replaced - look for app UI
  const hasAppUi = /material-symbols|Drop or select|BEST4IMG/i.test(dom);
  console.log(label, { bytes: dom.length, hasRoot, hasContent, hasAppUi, title: (dom.match(/<title>([^<]+)<\/title>/i) || [])[1] });
}
