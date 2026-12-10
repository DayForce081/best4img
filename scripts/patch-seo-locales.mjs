#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const localesDir = path.join(root, 'src/locales');

const NEW_SEO_EN = {
  'convert/image-to-webp': {
    title: 'Convert Images to WebP | BEST4IMG',
    description: 'Convert JPG and PNG images to modern WebP format locally in your browser with batch ZIP download.',
  },
  'convert/webp-to-jpg': {
    title: 'Convert WebP to JPG | BEST4IMG',
    description: 'Convert WebP images to widely compatible JPG files locally in your browser. No uploads.',
  },
  'convert/png-to-jpg': {
    title: 'Convert PNG to JPG | BEST4IMG',
    description: 'Convert PNG images to JPG locally in your browser. Transparent areas become white.',
  },
  'convert/jpg-to-png': {
    title: 'Convert JPG to PNG | BEST4IMG',
    description: 'Convert JPG photos to lossless PNG locally in your browser with batch download.',
  },
  'convert/jpg-to-webp': {
    title: 'Convert JPG to WebP | BEST4IMG',
    description: 'Convert JPG images to smaller WebP files locally in your browser for faster websites.',
  },
  'convert/png-to-webp': {
    title: 'Convert PNG to WebP | BEST4IMG',
    description: 'Convert PNG images to WebP locally in your browser while keeping visual quality high.',
  },
  'convert/webp-to-png': {
    title: 'Convert WebP to PNG | BEST4IMG',
    description: 'Convert WebP images to PNG locally in your browser for tools that need PNG.',
  },
  'convert/heic-to-jpg': {
    title: 'HEIC to JPG Converter | BEST4IMG',
    description: 'Convert iPhone HEIC/HEIF photos to JPG locally in your browser. Private, no uploads.',
  },
  'convert/heic-to-png': {
    title: 'HEIC to PNG Converter | BEST4IMG',
    description: 'Convert Apple HEIC photos to PNG locally in your browser with no server uploads.',
  },
  'compress/jpg': {
    title: 'Compress JPG Images Online | BEST4IMG',
    description: 'Compress JPG/JPEG photos locally in your browser with WebAssembly codecs. No uploads.',
  },
  'compress/png': {
    title: 'Compress PNG Images Online | BEST4IMG',
    description: 'Shrink PNG file size locally in your browser with palette quantization and oxipng.',
  },
  'compress/webp': {
    title: 'Compress WebP Images Online | BEST4IMG',
    description: 'Optimize WebP images locally in your browser for smaller files and faster pages.',
  },
};

const NEW_SEO_ZH = {
  'convert/image-to-webp': {
    title: '图片转 WebP | BEST4IMG',
    description: '在浏览器本地将 JPG、PNG 转为 WebP，支持批量下载 ZIP，无需上传。',
  },
  'convert/webp-to-jpg': {
    title: 'WebP 转 JPG | BEST4IMG',
    description: '在浏览器本地将 WebP 转为兼容性更好的 JPG，文件不上传服务器。',
  },
  'convert/png-to-jpg': {
    title: 'PNG 转 JPG | BEST4IMG',
    description: '在浏览器本地将 PNG 转为 JPG，透明区域会变为白色。',
  },
  'convert/jpg-to-png': {
    title: 'JPG 转 PNG | BEST4IMG',
    description: '在浏览器本地将 JPG 转为无损 PNG，支持批量处理。',
  },
  'convert/jpg-to-webp': {
    title: 'JPG 转 WebP | BEST4IMG',
    description: '在浏览器本地将 JPG 转为更小的 WebP，适合网站加速。',
  },
  'convert/png-to-webp': {
    title: 'PNG 转 WebP | BEST4IMG',
    description: '在浏览器本地将 PNG 转为 WebP，尽量保持画质。',
  },
  'convert/webp-to-png': {
    title: 'WebP 转 PNG | BEST4IMG',
    description: '在浏览器本地将 WebP 转为 PNG，方便不支持 WebP 的工具使用。',
  },
  'convert/heic-to-jpg': {
    title: 'HEIC 转 JPG | BEST4IMG',
    description: '在浏览器本地将 iPhone HEIC/HEIF 照片转为 JPG，隐私安全不上传。',
  },
  'convert/heic-to-png': {
    title: 'HEIC 转 PNG | BEST4IMG',
    description: '在浏览器本地将 Apple HEIC 照片转为 PNG，无需上传服务器。',
  },
  'compress/jpg': {
    title: '压缩 JPG 图片 | BEST4IMG',
    description: '在浏览器本地压缩 JPG/JPEG 照片，使用 WebAssembly 编码器，不上传文件。',
  },
  'compress/png': {
    title: '压缩 PNG 图片 | BEST4IMG',
    description: '在浏览器本地缩小 PNG 体积，支持调色板量化与 oxipng。',
  },
  'compress/webp': {
    title: '压缩 WebP 图片 | BEST4IMG',
    description: '在浏览器本地优化 WebP，让文件更小、页面更快。',
  },
};

// Machine-quality title translations for other locales (main pages + new long-tails)
const LOCALE_SEO_TITLES = {
  es: {
    home: { title: 'BEST4IMG | Herramientas de imagen locales gratis', description: 'Comprime, redimensiona, recorta, convierte y edita imágenes y GIFs en tu navegador sin subir archivos.' },
    compress: { title: 'Compresor de imágenes (JPG, PNG, WebP) | BEST4IMG', description: 'Comprime JPG, PNG y WebP localmente en el navegador con códecs WebAssembly.' },
    'convert-heic': { title: 'Convertidor HEIC a JPG y PNG | BEST4IMG', description: 'Convierte fotos HEIC/HEIF de iPhone a JPG o PNG localmente en el navegador.' },
    convert: { title: 'Conversor de formatos (JPG, PNG, WebP) | BEST4IMG', description: 'Convierte imágenes entre JPG, PNG y WebP localmente en el navegador.' },
    resize: { title: 'Redimensionar imágenes online | BEST4IMG', description: 'Cambia el tamaño de JPG, PNG, WebP y GIF animados en el navegador.' },
    crop: { title: 'Recortar imágenes y proporciones | BEST4IMG', description: 'Recorta fotos con dimensiones personalizadas o ratios sociales en el navegador.' },
    guides: { title: 'Guías de optimización de imágenes | BEST4IMG', description: 'Tutoriales prácticos sobre compresión, formatos, HEIC y rendimiento web.' },
  },
  fr: {
    home: { title: 'BEST4IMG | Outils image locaux gratuits', description: 'Compressez, redimensionnez, recadrez, convertissez et éditez images et GIFs dans le navigateur sans envoi serveur.' },
    compress: { title: 'Compresseur d’images (JPG, PNG, WebP) | BEST4IMG', description: 'Compressez JPG, PNG et WebP localement dans le navigateur avec des codecs WebAssembly.' },
    'convert-heic': { title: 'Convertisseur HEIC vers JPG et PNG | BEST4IMG', description: 'Convertissez des photos HEIC/HEIF iPhone en JPG ou PNG localement dans le navigateur.' },
    convert: { title: 'Convertisseur de formats (JPG, PNG, WebP) | BEST4IMG', description: 'Convertissez des images entre JPG, PNG et WebP localement dans le navigateur.' },
    resize: { title: 'Redimensionner des images en ligne | BEST4IMG', description: 'Redimensionnez JPG, PNG, WebP et GIF animés dans le navigateur.' },
    crop: { title: 'Recadrer images et ratios | BEST4IMG', description: 'Recadrez des photos avec dimensions personnalisées ou ratios sociaux dans le navigateur.' },
    guides: { title: 'Guides d’optimisation d’images | BEST4IMG', description: 'Tutoriels pratiques sur la compression, les formats, HEIC et les performances web.' },
  },
  de: {
    home: { title: 'BEST4IMG | Kostenlose lokale Bildtools', description: 'Bilder und GIFs lokal im Browser komprimieren, skalieren, zuschneiden, konvertieren und bearbeiten – ohne Upload.' },
    compress: { title: 'Bildkompressor (JPG, PNG, WebP) | BEST4IMG', description: 'JPG, PNG und WebP lokal im Browser mit WebAssembly-Codecs komprimieren.' },
    'convert-heic': { title: 'HEIC zu JPG & PNG Konverter | BEST4IMG', description: 'iPhone HEIC/HEIF Fotos lokal im Browser nach JPG oder PNG konvertieren.' },
    convert: { title: 'Bildformat-Konverter (JPG, PNG, WebP) | BEST4IMG', description: 'Bilder lokal im Browser zwischen JPG, PNG und WebP konvertieren.' },
    resize: { title: 'Bilder online verkleinern | BEST4IMG', description: 'JPG, PNG, WebP und animierte GIFs im Browser skalieren.' },
    crop: { title: 'Bilder zuschneiden & Seitenverhältnisse | BEST4IMG', description: 'Fotos mit eigenen Maßen oder Social-Ratios im Browser zuschneiden.' },
    guides: { title: 'Bildoptimierungs-Ratgeber | BEST4IMG', description: 'Praktische Anleitungen zu Kompression, Formaten, HEIC und Web-Performance.' },
  },
  it: {
    home: { title: 'BEST4IMG | Strumenti immagine locali gratis', description: 'Comprimi, ridimensiona, ritaglia, converti e modifica immagini e GIF nel browser senza caricarle.' },
    compress: { title: 'Compressore immagini (JPG, PNG, WebP) | BEST4IMG', description: 'Comprimi JPG, PNG e WebP localmente nel browser con codec WebAssembly.' },
    'convert-heic': { title: 'Convertitore HEIC in JPG e PNG | BEST4IMG', description: 'Converti foto HEIC/HEIF di iPhone in JPG o PNG localmente nel browser.' },
    convert: { title: 'Convertitore formati (JPG, PNG, WebP) | BEST4IMG', description: 'Converti immagini tra JPG, PNG e WebP localmente nel browser.' },
    resize: { title: 'Ridimensiona immagini online | BEST4IMG', description: 'Ridimensiona JPG, PNG, WebP e GIF animate nel browser.' },
    crop: { title: 'Ritaglia immagini e proporzioni | BEST4IMG', description: 'Ritaglia foto con dimensioni personalizzate o rapporti social nel browser.' },
    guides: { title: 'Guide di ottimizzazione immagini | BEST4IMG', description: 'Tutorial pratici su compressione, formati, HEIC e performance web.' },
  },
  pt: {
    home: { title: 'BEST4IMG | Ferramentas de imagem locais grátis', description: 'Comprima, redimensione, recorte, converta e edite imagens e GIFs no navegador sem enviar arquivos.' },
    compress: { title: 'Compressor de imagens (JPG, PNG, WebP) | BEST4IMG', description: 'Comprima JPG, PNG e WebP localmente no navegador com codecs WebAssembly.' },
    'convert-heic': { title: 'Conversor HEIC para JPG e PNG | BEST4IMG', description: 'Converta fotos HEIC/HEIF do iPhone para JPG ou PNG localmente no navegador.' },
    convert: { title: 'Conversor de formatos (JPG, PNG, WebP) | BEST4IMG', description: 'Converta imagens entre JPG, PNG e WebP localmente no navegador.' },
    resize: { title: 'Redimensionar imagens online | BEST4IMG', description: 'Redimensione JPG, PNG, WebP e GIFs animados no navegador.' },
    crop: { title: 'Cortar imagens e proporções | BEST4IMG', description: 'Corte fotos com dimensões personalizadas ou proporções sociais no navegador.' },
    guides: { title: 'Guias de otimização de imagens | BEST4IMG', description: 'Tutoriais práticos sobre compressão, formatos, HEIC e performance na web.' },
  },
  ja: {
    home: { title: 'BEST4IMG | 無料のローカル画像ツール', description: 'アップロードなしで、ブラウザ内で画像やGIFを圧縮・リサイズ・切り抜き・変換・編集。' },
    compress: { title: '画像圧縮（JPG・PNG・WebP）| BEST4IMG', description: 'WebAssemblyコーデックでJPG・PNG・WebPをブラウザ内でローカル圧縮。' },
    'convert-heic': { title: 'HEICをJPG・PNGに変換 | BEST4IMG', description: 'iPhoneのHEIC/HEIF写真をブラウザ内でJPGまたはPNGに変換。アップロード不要。' },
    convert: { title: '画像形式変換（JPG・PNG・WebP）| BEST4IMG', description: 'JPG・PNG・WebPをブラウザ内で相互変換。' },
    resize: { title: '画像リサイズ オンライン | BEST4IMG', description: 'JPG・PNG・WebP・アニメGIFをブラウザ内でリサイズ。' },
    crop: { title: '画像切り抜き・アスペクト比 | BEST4IMG', description: '任意サイズやSNS比率で写真をブラウザ内で切り抜き。' },
    guides: { title: '画像最適化ガイド | BEST4IMG', description: '圧縮・形式・HEIC・Webパフォーマンスの実践ガイド。' },
  },
  ko: {
    home: { title: 'BEST4IMG | 무료 로컬 이미지 도구', description: '업로드 없이 브라우저에서 이미지와 GIF를 압축·리사이즈·자르기·변환·편집하세요.' },
    compress: { title: '이미지 압축 (JPG, PNG, WebP) | BEST4IMG', description: 'WebAssembly 코덱으로 JPG, PNG, WebP를 브라우저에서 로컬 압축.' },
    'convert-heic': { title: 'HEIC를 JPG·PNG로 변환 | BEST4IMG', description: '아이폰 HEIC/HEIF 사진을 브라우저에서 JPG 또는 PNG로 변환. 업로드 없음.' },
    convert: { title: '이미지 형식 변환 (JPG, PNG, WebP) | BEST4IMG', description: 'JPG, PNG, WebP를 브라우저에서 서로 변환.' },
    resize: { title: '이미지 리사이즈 온라인 | BEST4IMG', description: 'JPG, PNG, WebP, 애니메이션 GIF를 브라우저에서 리사이즈.' },
    crop: { title: '이미지 자르기 & 비율 | BEST4IMG', description: '원하는 크기나 SNS 비율로 사진을 브라우저에서 자르기.' },
    guides: { title: '이미지 최적화 가이드 | BEST4IMG', description: '압축, 포맷, HEIC, 웹 성능에 대한 실용 가이드.' },
  },
};

function toolSeoEn() {
  const pair = (from, to, extraFaq = []) => ({
    howToTitle: `How to convert ${from} to ${to}`,
    howToSteps: [
      `Click the drop zone or drag your ${from} file(s) into the page.`,
      `BEST4IMG converts each file to ${to} entirely in your browser.`,
      'Download individual results or grab everything as a ZIP.',
    ],
    faqTitle: 'FAQ',
    faqs: [
      { q: `Is ${from} to ${to} conversion free?`, a: 'Yes. BEST4IMG runs conversion locally in your browser at no cost and without an account.' },
      { q: 'Do my images get uploaded?', a: 'No. Files stay on your device. Processing uses Canvas and WebAssembly in the browser tab.' },
      { q: 'How many files can I convert at once?', a: 'Up to 50 images per batch, with a 10MB limit per file for format conversion.' },
      ...extraFaq,
    ],
    relatedTitle: 'Related tools',
    related: [
      { label: 'Format Converter', href: 'convert' },
      { label: 'Image Compressor', href: 'compress' },
      { label: 'JPG vs PNG vs WebP guide', href: 'guides/jpg-vs-png-vs-webp' },
    ],
  });

  const compress = (fmt) => ({
    howToTitle: `How to compress ${fmt} images`,
    howToSteps: [
      `Drop your ${fmt} files onto the page or select them from disk.`,
      'Choose Optimal quality or set a custom quality level.',
      'Download the compressed files individually or as a ZIP archive.',
    ],
    faqTitle: 'FAQ',
    faqs: [
      { q: `Will compressing ${fmt} reduce quality a lot?`, a: 'Optimal mode targets a strong size reduction while keeping visual quality high. You can raise quality if you need a near-lossless result.' },
      { q: 'Are files uploaded to a server?', a: 'No. Compression runs with WebAssembly codecs inside your browser.' },
      { q: 'Is there a file limit?', a: 'You can compress up to 50 files per batch, max 10MB each.' },
    ],
    relatedTitle: 'Related tools',
    related: [
      { label: 'Image Compressor', href: 'compress' },
      { label: 'Format Converter', href: 'convert' },
      { label: 'Core Web Vitals guide', href: 'guides/compress-images-for-core-web-vitals' },
    ],
  });

  return {
    convert: pair('images', 'another format', [
      { q: 'Which formats are supported?', a: 'Input and output support JPG, PNG, and WebP.' },
    ]),
    'convert/image-to-jpg': pair('images', 'JPG', [
      { q: 'What happens to transparency?', a: 'Transparent pixels are filled with white when exporting to JPG.' },
    ]),
    'convert/image-to-png': pair('images', 'PNG'),
    'convert/image-to-webp': pair('images', 'WebP'),
    'convert/webp-to-jpg': pair('WebP', 'JPG'),
    'convert/png-to-jpg': pair('PNG', 'JPG', [
      { q: 'Will PNG transparency be kept?', a: 'No. JPG has no alpha channel, so transparent areas become white.' },
    ]),
    'convert/jpg-to-png': pair('JPG', 'PNG'),
    'convert/jpg-to-webp': pair('JPG', 'WebP'),
    'convert/png-to-webp': pair('PNG', 'WebP'),
    'convert/webp-to-png': pair('WebP', 'PNG'),
    'convert-heic': {
      howToTitle: 'How to convert HEIC to JPG or PNG',
      howToSteps: [
        'Drop iPhone HEIC/HEIF photos onto the page (up to 50 files, 50MB each).',
        'Pick JPG or PNG output. For JPG, adjust quality if needed.',
        'Download each converted photo or save the whole batch as a ZIP.',
      ],
      faqTitle: 'FAQ',
      faqs: [
        { q: 'Why won’t some apps open my iPhone photos?', a: 'Many apps and websites still expect JPG or PNG. HEIC is efficient but less compatible outside Apple devices.' },
        { q: 'Does conversion upload my photos?', a: 'No. Decoding happens in your browser with a native decode attempt first, then a modern libheif-based fallback (heic-to).' },
        { q: 'Is EXIF / GPS kept?', a: 'Output files do not copy EXIF or GPS metadata, which helps protect location privacy.' },
        { q: 'Can I convert HEIC to PNG?', a: 'Yes. Choose PNG in output settings, or open the dedicated HEIC to PNG page.' },
      ],
      relatedTitle: 'Related tools',
      related: [
        { label: 'HEIC to PNG', href: 'convert/heic-to-png' },
        { label: 'Image Compressor', href: 'compress' },
        { label: 'HEIC guide', href: 'guides/understanding-heic-and-converting-iphone-photos' },
      ],
    },
    'convert/heic-to-jpg': {
      howToTitle: 'How to convert HEIC to JPG',
      howToSteps: [
        'Add your .heic or .heif photos.',
        'Adjust JPG quality if you want a smaller file.',
        'Download the JPG results or a ZIP of the batch.',
      ],
      faqTitle: 'FAQ',
      faqs: [
        { q: 'Is HEIC to JPG free on BEST4IMG?', a: 'Yes. Everything runs locally in the browser with no account required.' },
        { q: 'Will orientation be correct?', a: 'Yes. Orientation is corrected automatically from the image container / EXIF display orientation.' },
        { q: 'Do you keep GPS data?', a: 'No. Metadata is removed from the exported JPG.' },
      ],
      relatedTitle: 'Related tools',
      related: [
        { label: 'HEIC to PNG', href: 'convert/heic-to-png' },
        { label: 'Compress JPG', href: 'compress/jpg' },
        { label: 'HEIC guide', href: 'guides/understanding-heic-and-converting-iphone-photos' },
      ],
    },
    'convert/heic-to-png': {
      howToTitle: 'How to convert HEIC to PNG',
      howToSteps: [
        'Drop HEIC/HEIF files onto the converter.',
        'Wait for each photo to decode locally in your browser.',
        'Download the PNG files individually or as a ZIP.',
      ],
      faqTitle: 'FAQ',
      faqs: [
        { q: 'When should I choose PNG over JPG?', a: 'Choose PNG when you need a lossless raster or will edit further. Choose JPG for everyday sharing and smaller files.' },
        { q: 'Are photos uploaded?', a: 'No. Conversion stays on your device.' },
        { q: 'What about Live Photos?', a: 'BEST4IMG exports the primary still image from the HEIC container.' },
      ],
      relatedTitle: 'Related tools',
      related: [
        { label: 'HEIC to JPG', href: 'convert/heic-to-jpg' },
        { label: 'Compress PNG', href: 'compress/png' },
        { label: 'HEIC guide', href: 'guides/understanding-heic-and-converting-iphone-photos' },
      ],
    },
    compress: compress('JPG/PNG/WebP'),
    'compress/jpg': compress('JPG'),
    'compress/png': compress('PNG'),
    'compress/webp': compress('WebP'),
    'compress/svg': {
      howToTitle: 'How to compress SVG files',
      howToSteps: [
        'Select one or more SVG files.',
        'Let BEST4IMG minify and optimize the markup locally.',
        'Download the optimized SVG output.',
      ],
      faqTitle: 'FAQ',
      faqs: [
        { q: 'Will SVG compression change how it looks?', a: 'Optimization removes redundant data while aiming to preserve visual paths and appearance.' },
        { q: 'Is SVG uploaded?', a: 'No. Processing stays in your browser.' },
      ],
      relatedTitle: 'Related tools',
      related: [
        { label: 'Image Compressor', href: 'compress' },
        { label: 'Format Converter', href: 'convert' },
      ],
    },
    resize: {
      howToTitle: 'How to resize images',
      howToSteps: [
        'Upload JPG, PNG, WebP, or GIF files.',
        'Choose percentage, exact size, or longest-side mode.',
        'Download the resized results.',
      ],
      faqTitle: 'FAQ',
      faqs: [
        { q: 'Can I resize animated GIFs?', a: 'Yes. Open Resize GIF or enable GIF mode to keep frame timing.' },
        { q: 'Do files leave my device?', a: 'No. Resizing runs locally in the browser.' },
      ],
      relatedTitle: 'Related tools',
      related: [
        { label: 'Crop Images', href: 'crop' },
        { label: 'Image Compressor', href: 'compress' },
      ],
    },
    crop: {
      howToTitle: 'How to crop images',
      howToSteps: [
        'Open an image in the cropper.',
        'Drag the crop box or pick an aspect ratio.',
        'Export the cropped result.',
      ],
      faqTitle: 'FAQ',
      faqs: [
        { q: 'Can I crop GIFs?', a: 'Yes. Use the Crop GIF tool to crop every frame.' },
        { q: 'Is cropping private?', a: 'Yes. Images are processed locally.' },
      ],
      relatedTitle: 'Related tools',
      related: [
        { label: 'Avatar Crop', href: 'avatar-crop' },
        { label: 'ID Photo Crop', href: 'id-photo-crop' },
      ],
    },
  };
}

function toolSeoZh() {
  const pair = (from, to, extraFaq = []) => ({
    howToTitle: `如何把 ${from} 转成 ${to}`,
    howToSteps: [
      `点击上传区域或把 ${from} 文件拖进页面。`,
      `BEST4IMG 会在浏览器本地把文件转成 ${to}。`,
      '可单独下载，也可打包成 ZIP。',
    ],
    faqTitle: '常见问题',
    faqs: [
      { q: `${from} 转 ${to} 收费吗？`, a: '不收费。转换在浏览器本地完成，也无需注册。' },
      { q: '图片会上传到服务器吗？', a: '不会。文件留在你的设备上，使用浏览器 Canvas 与 WebAssembly 处理。' },
      { q: '一次能转多少张？', a: '格式转换最多 50 张，单文件不超过 10MB。' },
      ...extraFaq,
    ],
    relatedTitle: '相关工具',
    related: [
      { label: '格式转换', href: 'convert' },
      { label: '图片压缩', href: 'compress' },
      { label: 'JPG / PNG / WebP 指南', href: 'guides/jpg-vs-png-vs-webp' },
    ],
  });
  const compress = (fmt) => ({
    howToTitle: `如何压缩 ${fmt} 图片`,
    howToSteps: [
      `把 ${fmt} 文件拖到页面或从本地选择。`,
      '选择智能优化或自定义质量。',
      '下载单张结果或打包 ZIP。',
    ],
    faqTitle: '常见问题',
    faqs: [
      { q: `压缩 ${fmt} 会不会很糊？`, a: '智能模式会在体积和观感之间平衡。需要更接近无损时，可提高质量。' },
      { q: '文件会上传吗？', a: '不会。压缩在浏览器内用 WebAssembly 完成。' },
      { q: '有数量限制吗？', a: '每批最多 50 个文件，单个不超过 10MB。' },
    ],
    relatedTitle: '相关工具',
    related: [
      { label: '图片压缩', href: 'compress' },
      { label: '格式转换', href: 'convert' },
      { label: '网站性能指南', href: 'guides/compress-images-for-core-web-vitals' },
    ],
  });
  return {
    convert: pair('图片', '其他格式', [{ q: '支持哪些格式？', a: '输入和输出支持 JPG、PNG、WebP。' }]),
    'convert/image-to-jpg': pair('图片', 'JPG', [{ q: '透明背景怎么办？', a: '导出 JPG 时透明像素会填充为白色。' }]),
    'convert/image-to-png': pair('图片', 'PNG'),
    'convert/image-to-webp': pair('图片', 'WebP'),
    'convert/webp-to-jpg': pair('WebP', 'JPG'),
    'convert/png-to-jpg': pair('PNG', 'JPG', [{ q: 'PNG 透明度会保留吗？', a: '不会。JPG 没有透明通道，透明区域会变成白色。' }]),
    'convert/jpg-to-png': pair('JPG', 'PNG'),
    'convert/jpg-to-webp': pair('JPG', 'WebP'),
    'convert/png-to-webp': pair('PNG', 'WebP'),
    'convert/webp-to-png': pair('WebP', 'PNG'),
    'convert-heic': {
      howToTitle: '如何把 HEIC 转成 JPG 或 PNG',
      howToSteps: [
        '把 iPhone 的 HEIC/HEIF 照片拖进页面（最多 50 张，单张 50MB）。',
        '选择 JPG 或 PNG。JPG 可调节质量。',
        '下载单张或打包 ZIP。',
      ],
      faqTitle: '常见问题',
      faqs: [
        { q: '为什么有些软件打不开我的 iPhone 照片？', a: '很多应用和网站仍默认 JPG/PNG。HEIC 体积小，但在 Apple 设备外兼容性较差。' },
        { q: '转换会上传照片吗？', a: '不会。先尝试浏览器原生解码，失败后再用基于新版 libheif 的 heic-to 回退方案，全程在本地完成。' },
        { q: '会保留 EXIF / GPS 吗？', a: '导出文件不会复制 EXIF 或 GPS，有助于保护位置隐私。' },
        { q: '可以转成 PNG 吗？', a: '可以。在输出设置里选 PNG，或打开 HEIC 转 PNG 专页。' },
      ],
      relatedTitle: '相关工具',
      related: [
        { label: 'HEIC 转 PNG', href: 'convert/heic-to-png' },
        { label: '图片压缩', href: 'compress' },
        { label: 'HEIC 指南', href: 'guides/understanding-heic-and-converting-iphone-photos' },
      ],
    },
    'convert/heic-to-jpg': {
      howToTitle: '如何把 HEIC 转成 JPG',
      howToSteps: ['添加 .heic 或 .heif 照片。', '按需调整 JPG 质量。', '下载 JPG 或批量 ZIP。'],
      faqTitle: '常见问题',
      faqs: [
        { q: 'HEIC 转 JPG 免费吗？', a: '免费，本地处理，无需账号。' },
        { q: '方向会不会歪？', a: '会按容器 / EXIF 显示方向自动校正。' },
        { q: '保留 GPS 吗？', a: '不保留，导出会移除元数据。' },
      ],
      relatedTitle: '相关工具',
      related: [
        { label: 'HEIC 转 PNG', href: 'convert/heic-to-png' },
        { label: '压缩 JPG', href: 'compress/jpg' },
        { label: 'HEIC 指南', href: 'guides/understanding-heic-and-converting-iphone-photos' },
      ],
    },
    'convert/heic-to-png': {
      howToTitle: '如何把 HEIC 转成 PNG',
      howToSteps: ['拖入 HEIC/HEIF 文件。', '等待浏览器本地解码。', '下载 PNG 或 ZIP。'],
      faqTitle: '常见问题',
      faqs: [
        { q: '什么时候选 PNG 而不是 JPG？', a: '需要无损或继续编辑时选 PNG；日常分享、更小体积选 JPG。' },
        { q: '会上传吗？', a: '不会，全程在设备本地完成。' },
        { q: '实况照片怎么处理？', a: '会导出 HEIC 容器中的主静态图。' },
      ],
      relatedTitle: '相关工具',
      related: [
        { label: 'HEIC 转 JPG', href: 'convert/heic-to-jpg' },
        { label: '压缩 PNG', href: 'compress/png' },
        { label: 'HEIC 指南', href: 'guides/understanding-heic-and-converting-iphone-photos' },
      ],
    },
    compress: compress('JPG/PNG/WebP'),
    'compress/jpg': compress('JPG'),
    'compress/png': compress('PNG'),
    'compress/webp': compress('WebP'),
    'compress/svg': {
      howToTitle: '如何压缩 SVG',
      howToSteps: ['选择 SVG 文件。', '在本地优化精简标记。', '下载优化后的 SVG。'],
      faqTitle: '常见问题',
      faqs: [
        { q: '压缩后外观会变吗？', a: '优化会去掉冗余数据，并尽量保持路径与观感。' },
        { q: '会上传吗？', a: '不会。' },
      ],
      relatedTitle: '相关工具',
      related: [
        { label: '图片压缩', href: 'compress' },
        { label: '格式转换', href: 'convert' },
      ],
    },
    resize: {
      howToTitle: '如何调整图片尺寸',
      howToSteps: ['上传 JPG、PNG、WebP 或 GIF。', '选择百分比、精确尺寸或最长边模式。', '下载结果。'],
      faqTitle: '常见问题',
      faqs: [
        { q: '能改动图 GIF 吗？', a: '可以，使用「调整 GIF 尺寸」并保留帧时序。' },
        { q: '文件会离开设备吗？', a: '不会，本地处理。' },
      ],
      relatedTitle: '相关工具',
      related: [
        { label: '裁剪图片', href: 'crop' },
        { label: '图片压缩', href: 'compress' },
      ],
    },
    crop: {
      howToTitle: '如何裁剪图片',
      howToSteps: ['在裁剪器中打开图片。', '拖动裁剪框或选择比例。', '导出裁剪结果。'],
      faqTitle: '常见问题',
      faqs: [
        { q: '能裁剪 GIF 吗？', a: '可以，使用「裁剪 GIF」处理每一帧。' },
        { q: '裁剪私密吗？', a: '是，图片在本地处理。' },
      ],
      relatedTitle: '相关工具',
      related: [
        { label: '头像裁剪', href: 'avatar-crop' },
        { label: '证件照裁剪', href: 'id-photo-crop' },
      ],
    },
  };
}

function patchEn(data) {
  data.seoPages = { ...data.seoPages, ...NEW_SEO_EN };

  // Fix HEIC underHood
  if (data.site?.heicConverter?.content?.underHood) {
    data.site.heicConverter.content.underHood.cards = [
      {
        title: 'Native decode first, modern libheif fallback',
        body: 'BEST4IMG tries the browser’s native HEIC decoder first (for example Safari). If that fails, it loads heic-to on demand — powered by libheif 1.23.x — to handle recent iPhone HEICs with grid images, gain maps, and 10-bit color, entirely in your tab.',
      },
      {
        title: 'Single-file sequential processing',
        body: 'HEIC decoding is more CPU-intensive than PNG or JPEG. Processing one file at a time keeps the page responsive while a batch converts.',
      },
    ];
  }
  if (data.site?.heicConverter?.settings && !data.site.heicConverter.settings.format) {
    data.site.heicConverter.settings.format = 'Output format';
  }

  // Fix guide mention of heic2any
  const heicGuide = data.guides?.articles?.find((a) => a.slug === 'understanding-heic-and-converting-iphone-photos');
  if (heicGuide) {
    for (const section of heicGuide.sections || []) {
      for (let i = 0; i < (section.paragraphs || []).length; i++) {
        section.paragraphs[i] = section.paragraphs[i].replace(
          /browser-based WebAssembly decoders \(such as heic2any\)/gi,
          'browser-based decoding (native HEIC support when available, otherwise heic-to / libheif)',
        ).replace(
          /heic2any/gi,
          'heic-to',
        );
      }
    }
  }

  // Fix site underHood / autopilot mentions if any
  const walk = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      obj.forEach(walk);
      return;
    }
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string' && v.includes('heic2any')) {
        obj[k] = v.replace(/heic2any/g, 'heic-to (libheif)');
      } else walk(v);
    }
  };
  walk(data.site);

  data.toolSeo = toolSeoEn();
  data.notFound = {
    title: 'Page not found',
    body: 'This page does not exist. Head back to the homepage to find the image tool you need.',
    home: 'Back to homepage',
  };
  data.compressPresets = {
    jpg: {
      title: 'Compress JPG Images',
      subtitle: 'Shrink JPG/JPEG file size locally in your browser',
      drop: 'Drop or select JPG files',
      hint: 'JPG/JPEG only, up to 50 files, max 10MB each',
    },
    png: {
      title: 'Compress PNG Images',
      subtitle: 'Optimize PNG files locally with WebAssembly codecs',
      drop: 'Drop or select PNG files',
      hint: 'PNG only, up to 50 files, max 10MB each',
    },
    webp: {
      title: 'Compress WebP Images',
      subtitle: 'Make WebP files smaller without uploading them',
      drop: 'Drop or select WebP files',
      hint: 'WebP only, up to 50 files, max 10MB each',
    },
  };
  data.heicPresets = {
    jpg: {
      title: 'HEIC to JPG Converter',
      subtitle: 'Convert Apple HEIC photos to JPG locally in your browser',
    },
    png: {
      title: 'HEIC to PNG Converter',
      subtitle: 'Convert Apple HEIC photos to PNG locally in your browser',
    },
  };

  if (data['format-converter']?.ui) {
    data['format-converter'].ui.pairTitle = '{{from}} to {{to}}';
    data['format-converter'].ui.pairSubtitle = 'Upload {{from}} images and convert them to {{to}} locally in your browser.';
  }

  // Extend home directory convert links
  const directory = data['home.ui']?.directory;
  if (Array.isArray(directory)) {
    const convertGroup = directory.find((g) => g.title === 'Convert' || (g.links || []).some((l) => l[1] === 'convert'));
    if (convertGroup) {
      const existing = new Set(convertGroup.links.map((l) => l[1]));
      const extras = [
        ['WebP to JPG', 'convert/webp-to-jpg'],
        ['PNG to JPG', 'convert/png-to-jpg'],
        ['JPG to PNG', 'convert/jpg-to-png'],
        ['JPG to WebP', 'convert/jpg-to-webp'],
        ['PNG to WebP', 'convert/png-to-webp'],
        ['WebP to PNG', 'convert/webp-to-png'],
        ['HEIC to PNG', 'convert/heic-to-png'],
        ['Image to WebP', 'convert/image-to-webp'],
      ];
      for (const item of extras) {
        if (!existing.has(item[1])) convertGroup.links.push(item);
      }
    }
    const optimizeGroup = directory.find((g) => /compress|optimize/i.test(g.title) || (g.links || []).some((l) => l[1] === 'compress'));
    if (optimizeGroup) {
      const existing = new Set(optimizeGroup.links.map((l) => l[1]));
      for (const item of [
        ['Compress JPG', 'compress/jpg'],
        ['Compress PNG', 'compress/png'],
        ['Compress WebP', 'compress/webp'],
      ]) {
        if (!existing.has(item[1])) optimizeGroup.links.push(item);
      }
    }
  }

  // splitRouteTitles
  if (data['home.ui']?.splitRouteTitles) {
    Object.assign(data['home.ui'].splitRouteTitles, {
      'convert/webp-to-jpg': 'WebP to JPG',
      'convert/png-to-jpg': 'PNG to JPG',
      'convert/jpg-to-png': 'JPG to PNG',
      'convert/jpg-to-webp': 'JPG to WebP',
      'convert/png-to-webp': 'PNG to WebP',
      'convert/webp-to-png': 'WebP to PNG',
      'convert/image-to-webp': 'Image to WebP',
      'convert/heic-to-jpg': 'HEIC to JPG',
      'convert/heic-to-png': 'HEIC to PNG',
      'compress/jpg': 'Compress JPG',
      'compress/png': 'Compress PNG',
      'compress/webp': 'Compress WebP',
    });
  }

  return data;
}

function patchZh(data) {
  data.seoPages = { ...data.seoPages, ...NEW_SEO_ZH };

  if (data.site?.heicConverter?.content?.underHood) {
    data.site.heicConverter.content.underHood.cards = [
      {
        title: '优先原生解码，必要时回退到新版 libheif',
        body: 'BEST4IMG 会先尝试浏览器自带的 HEIC 解码（例如 Safari）。失败时再按需加载 heic-to（基于 libheif 1.23.x），以处理较新的 iPhone HEIC（网格图、增益图、10-bit），全过程都在当前标签页完成。',
      },
      {
        title: '单文件顺序处理',
        body: 'HEIC 解码比 PNG/JPEG 更吃 CPU。一次只处理一张，批量转换时页面仍能保持流畅。',
      },
    ];
  }
  if (data.site?.heicConverter?.settings && !data.site.heicConverter.settings.format) {
    data.site.heicConverter.settings.format = '输出格式';
  }

  const heicGuide = data.guides?.articles?.find((a) => a.slug === 'understanding-heic-and-converting-iphone-photos');
  if (heicGuide) {
    for (const section of heicGuide.sections || []) {
      for (let i = 0; i < (section.paragraphs || []).length; i++) {
        section.paragraphs[i] = section.paragraphs[i]
          .replace(/heic2any/gi, 'heic-to')
          .replace(/基于浏览器的 WebAssembly 解码器（例如 heic-to）/g, '基于浏览器的解码（优先原生 HEIC，必要时使用 heic-to / libheif）');
      }
    }
  }

  const walk = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) return void obj.forEach(walk);
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string' && v.includes('heic2any')) obj[k] = v.replace(/heic2any/g, 'heic-to（libheif）');
      else walk(v);
    }
  };
  walk(data.site);

  data.toolSeo = toolSeoZh();
  data.notFound = {
    title: '页面不存在',
    body: '这个地址没有对应页面。回首页找你需要的图片工具吧。',
    home: '返回首页',
  };
  data.compressPresets = {
    jpg: { title: '压缩 JPG 图片', subtitle: '在浏览器本地缩小 JPG/JPEG 体积', drop: '拖放或选择 JPG 文件', hint: '仅 JPG/JPEG，最多 50 个，单个不超过 10MB' },
    png: { title: '压缩 PNG 图片', subtitle: '用 WebAssembly 在本地优化 PNG', drop: '拖放或选择 PNG 文件', hint: '仅 PNG，最多 50 个，单个不超过 10MB' },
    webp: { title: '压缩 WebP 图片', subtitle: '本地压缩 WebP，无需上传', drop: '拖放或选择 WebP 文件', hint: '仅 WebP，最多 50 个，单个不超过 10MB' },
  };
  data.heicPresets = {
    jpg: { title: 'HEIC 转 JPG', subtitle: '在浏览器本地把 Apple HEIC 转为 JPG' },
    png: { title: 'HEIC 转 PNG', subtitle: '在浏览器本地把 Apple HEIC 转为 PNG' },
  };
  if (data['format-converter']?.ui) {
    data['format-converter'].ui.pairTitle = '{{from}} 转 {{to}}';
    data['format-converter'].ui.pairSubtitle = '上传 {{from}} 图片，在浏览器本地转换为 {{to}}。';
  }

  const directory = data['home.ui']?.directory;
  if (Array.isArray(directory)) {
    const convertGroup = directory.find((g) => (g.links || []).some((l) => l[1] === 'convert'));
    if (convertGroup) {
      const existing = new Set(convertGroup.links.map((l) => l[1]));
      for (const item of [
        ['WebP 转 JPG', 'convert/webp-to-jpg'],
        ['PNG 转 JPG', 'convert/png-to-jpg'],
        ['JPG 转 PNG', 'convert/jpg-to-png'],
        ['JPG 转 WebP', 'convert/jpg-to-webp'],
        ['PNG 转 WebP', 'convert/png-to-webp'],
        ['WebP 转 PNG', 'convert/webp-to-png'],
        ['HEIC 转 PNG', 'convert/heic-to-png'],
        ['图片转 WebP', 'convert/image-to-webp'],
      ]) if (!existing.has(item[1])) convertGroup.links.push(item);
    }
    const optimizeGroup = directory.find((g) => (g.links || []).some((l) => l[1] === 'compress'));
    if (optimizeGroup) {
      const existing = new Set(optimizeGroup.links.map((l) => l[1]));
      for (const item of [
        ['压缩 JPG', 'compress/jpg'],
        ['压缩 PNG', 'compress/png'],
        ['压缩 WebP', 'compress/webp'],
      ]) if (!existing.has(item[1])) optimizeGroup.links.push(item);
    }
  }
  if (data['home.ui']?.splitRouteTitles) {
    Object.assign(data['home.ui'].splitRouteTitles, {
      'convert/webp-to-jpg': 'WebP 转 JPG',
      'convert/png-to-jpg': 'PNG 转 JPG',
      'convert/jpg-to-png': 'JPG 转 PNG',
      'convert/jpg-to-webp': 'JPG 转 WebP',
      'convert/png-to-webp': 'PNG 转 WebP',
      'convert/webp-to-png': 'WebP 转 PNG',
      'convert/image-to-webp': '图片转 WebP',
      'convert/heic-to-jpg': 'HEIC 转 JPG',
      'convert/heic-to-png': 'HEIC 转 PNG',
      'compress/jpg': '压缩 JPG',
      'compress/png': '压缩 PNG',
      'compress/webp': '压缩 WebP',
    });
  }
  return data;
}

function patchOther(locale, data) {
  const titles = LOCALE_SEO_TITLES[locale];
  if (!titles) return data;
  // Start from English seoPages as base so hreflang pages have localized main titles
  const en = JSON.parse(fs.readFileSync(path.join(localesDir, 'en.json'), 'utf8'));
  data.seoPages = { ...(en.seoPages || {}), ...(data.seoPages || {}), ...titles };
  // Merge new EN long-tail keys if missing
  for (const [k, v] of Object.entries(NEW_SEO_EN)) {
    if (!data.seoPages[k]) data.seoPages[k] = v;
  }
  data.notFound = data.notFound || {
    title: 'Page not found',
    body: 'This page does not exist. Head back to the homepage to find the image tool you need.',
    home: 'Back to homepage',
  };
  // toolSeo falls back to English via i18next
  if (data.site?.heicConverter?.settings && !data.site.heicConverter.settings.format) {
    data.site.heicConverter.settings.format = 'Output format';
  }
  const walk = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) return void obj.forEach(walk);
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string' && v.includes('heic2any')) obj[k] = v.replace(/heic2any/g, 'heic-to (libheif)');
      else walk(v);
    }
  };
  walk(data.site);
  return data;
}

const files = fs.readdirSync(localesDir).filter((f) => f.endsWith('.json'));
files.sort((a, b) => {
  const rank = (f) => (f === 'en.json' ? 0 : f === 'zh.json' ? 1 : 2);
  return rank(a) - rank(b) || a.localeCompare(b);
});
for (const file of files) {
  const locale = file.replace(/\.json$/, '');
  const full = path.join(localesDir, file);
  let data = JSON.parse(fs.readFileSync(full, 'utf8'));
  if (locale === 'en') data = patchEn(data);
  else if (locale === 'zh') data = patchZh(data);
  else if (locale === 'zh-tw') {
    // Prefer Chinese content where possible; reuse zh toolSeo/seo long-tails with TW wording light touch
    data = patchOther('zh-tw', data);
    // Overlay a few TW titles
    data.seoPages = {
      ...data.seoPages,
      home: { title: 'BEST4IMG | 免費本地圖片工具', description: '在瀏覽器本地壓縮、調整大小、裁剪、轉換與編輯圖片和 GIF，無需上傳。' },
      compress: { title: '圖片壓縮（JPG、PNG、WebP）| BEST4IMG', description: '在瀏覽器以 WebAssembly 編碼器本地壓縮 JPG、PNG、WebP。' },
      'convert-heic': { title: 'HEIC 轉 JPG／PNG | BEST4IMG', description: '在瀏覽器本地將 iPhone HEIC/HEIF 轉成 JPG 或 PNG。' },
      convert: { title: '圖片格式轉換（JPG、PNG、WebP）| BEST4IMG', description: '在瀏覽器本地於 JPG、PNG、WebP 之間轉換。' },
      resize: { title: '線上調整圖片尺寸 | BEST4IMG', description: '在瀏覽器調整 JPG、PNG、WebP 與動態 GIF 尺寸。' },
      crop: { title: '裁剪圖片與比例 | BEST4IMG', description: '在瀏覽器依自訂尺寸或社群比例裁剪照片。' },
      guides: { title: '圖片優化指南 | BEST4IMG', description: '壓縮、格式、HEIC 與網站效能的實用教學。' },
    };
    data.notFound = { title: '找不到頁面', body: '這個網址沒有對應頁面。回首頁尋找你需要的圖片工具。', home: '返回首頁' };
  } else data = patchOther(locale, data);

  fs.writeFileSync(full, JSON.stringify(data, null, 2) + '\n');
  console.log('patched', locale);
}
