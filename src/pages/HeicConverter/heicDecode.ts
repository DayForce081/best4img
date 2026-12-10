// HEIC/HEIF -> JPEG/PNG decoding with a fallback chain:
//   1. Browser-native decode (Safari / iOS can decode HEIC natively)
//   2. heic-to (libheif 1.23.x, handles recent iPhone HEIC: grid images, gain maps, 10-bit)
// heic-to is only loaded on demand (dynamic import), so it doesn't weigh down the initial bundle.

export type HeicOutputType = 'image/jpeg' | 'image/png';

export class HeicDecodeError extends Error {
  readonly details: string[];
  constructor(summary: string, details: string[]) {
    super(summary);
    this.name = 'HeicDecodeError';
    this.details = details;
  }
}

/** Turns any thrown value (Error, string, or plain object like {code, message}) into readable text. */
export function describeError(err: unknown): string {
  if (err == null) return '';
  if (typeof err === 'string') return err.trim().replace(/^Error:\s*/, '');
  // Strip the "Error: " prefix that String(error) adds (heic-to's worker sends errors this way).
  if (err instanceof Error) return (err.message.trim() || err.name).replace(/^Error:\s*/, '');
  if (typeof err === 'object') {
    const obj = err as Record<string, unknown>;
    const parts: string[] = [];
    if (typeof obj.message === 'string' && obj.message.trim()) parts.push(obj.message.trim().replace(/^Error:\s*/, ''));
    if (obj.code !== undefined && obj.code !== null && typeof obj.code !== 'object') {
      parts.push(`(code ${String(obj.code)})`);
    }
    if (parts.length > 0) return parts.join(' ');
    try {
      const json = JSON.stringify(err);
      if (json && json !== '{}') return json;
    } catch {
      // ignore circular structures
    }
  }
  return String(err);
}

function canvasToBlob(
  source: CanvasImageSource,
  width: number,
  height: number,
  type: HeicOutputType,
  quality: number,
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.reject(new Error('Canvas 2D context unavailable'));
  if (type === 'image/jpeg') {
    // JPEG has no alpha: paint white first so transparent pixels don't turn black.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(source, 0, 0, width, height);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        canvas.width = 1;
        canvas.height = 1;
        if (blob && blob.size > 0) resolve(blob);
        else reject(new Error(`Canvas could not encode ${type === 'image/png' ? 'PNG' : 'JPEG'}`));
      },
      type,
      type === 'image/jpeg' ? quality : undefined,
    );
  });
}

async function decodeNative(blob: Blob, type: HeicOutputType, quality: number): Promise<Blob> {
  if (typeof createImageBitmap === 'function') {
    let bitmap: ImageBitmap | null = null;
    try {
      // 'from-image' applies EXIF/container orientation, matching the displayed shooting orientation.
      bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
    } catch {
      bitmap = null;
    }
    if (bitmap) {
      try {
        return await canvasToBlob(bitmap, bitmap.width, bitmap.height, type, quality);
      } finally {
        bitmap.close();
      }
    }
  }

  // Fallback for browsers without createImageBitmap support for this format.
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) throw new Error('Browser decoded an empty image');
    return await canvasToBlob(img, img.naturalWidth, img.naturalHeight, type, quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function decodeWithHeicTo(blob: Blob, type: HeicOutputType, quality: number): Promise<Blob> {
  const { heicTo } = await import('heic-to');
  // heic-to returns the primary image (for multi-image / image-sequence HEIC) with HEIF
  // rotation/mirror transforms and EXIF orientation already applied.
  const out = await heicTo({ blob, type, quality: type === 'image/jpeg' ? quality : undefined });
  if (!out || out.size === 0) throw new Error('Produced empty blob.');
  return out;
}

/**
 * Convert a HEIC/HEIF file to JPEG or PNG.
 * @param quality JPEG quality between 0 and 1 (ignored for PNG).
 */
export async function convertHeic(
  blob: Blob,
  quality: number,
  type: HeicOutputType = 'image/jpeg',
): Promise<Blob> {
  try {
    return await decodeNative(blob, type, quality);
  } catch {
    // Most browsers (Chrome, Firefox, Edge) cannot decode HEIC natively, so this failure is
    // expected and not reported; the heic-to error below is the meaningful one.
  }

  const failures: string[] = [];

  try {
    return await decodeWithHeicTo(blob, type, quality);
  } catch (err) {
    const msg = describeError(err);
    if (msg) failures.push(msg);
  }

  const unique = [...new Set(failures)];
  throw new HeicDecodeError(unique.join('; ') || 'HEIC decoding failed', unique);
}

/** @deprecated Use convertHeic(..., 'image/jpeg') */
export async function convertHeicToJpeg(blob: Blob, quality: number): Promise<Blob> {
  return convertHeic(blob, quality, 'image/jpeg');
}
