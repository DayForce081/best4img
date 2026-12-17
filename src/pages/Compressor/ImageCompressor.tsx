import { useState, useCallback, useEffect, useRef } from 'react';
import type { FileEntry, WorkerResponse } from '../../types';
import FileRow from './FileRow';
import DropZone from '../../components/ui/DropZone';
import JSZip from 'jszip';
import type { PageCopy } from '../../i18n';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_FILES = 50;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
const SVG_TYPES = ['image/svg+xml'];

let idCounter = 0;
function nextId(): string {
  return `file-${++idCounter}-${Date.now()}`;
}

function getFileType(file: File) {
  return file.type || (/\.svg$/i.test(file.name) ? 'image/svg+xml' : '');
}

interface PseudoProgressProfile {
  preWorkerTarget: number;
  postWorkerTarget: number;
  tickMs: number;
}

function getPseudoProgressProfile(fileSize: number): PseudoProgressProfile {
  if (fileSize < 500 * 1024) {
    return { preWorkerTarget: 38, postWorkerTarget: 92, tickMs: 55 };
  }
  if (fileSize < 3 * 1024 * 1024) {
    return { preWorkerTarget: 32, postWorkerTarget: 88, tickMs: 80 };
  }
  if (fileSize < 8 * 1024 * 1024) {
    return { preWorkerTarget: 26, postWorkerTarget: 84, tickMs: 120 };
  }
  return { preWorkerTarget: 20, postWorkerTarget: 78, tickMs: 170 };
}

interface ImageCompressorProps {
  variant?: 'default' | 'easy';
  showHero?: boolean;
  copy?: PageCopy['compressor'];
  svgOnly?: boolean;
  acceptedOnly?: 'image/jpeg' | 'image/png' | 'image/webp';
  sample?: { src: string; trySample: string; loading: string; error: string; compare: string; original: string; compressed: string };
}

export default function ImageCompressor({
  variant = 'default',
  showHero = true,
  copy,
  svgOnly = false,
  acceptedOnly,
  sample,
}: ImageCompressorProps) {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [useOptimal, setUseOptimal] = useState(true);
  const [quality, setQuality] = useState(90);
  const [isDragOver, setIsDragOver] = useState(false);
  const [sampleState, setSampleState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [sampleFile, setSampleFile] = useState<File>();
  const loadingSample = useRef(false);
  const sampleEntry = sampleFile ? files.find((entry) => entry.file === sampleFile) : undefined;
  const workerRef = useRef<Worker | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const progressTimersRef = useRef<Map<string, number>>(new Map());
  const progressTargetsRef = useRef<Map<string, number>>(new Map());
  const isEasy = variant === 'easy';
  const acceptedTypes = svgOnly ? SVG_TYPES : acceptedOnly ? [acceptedOnly] : ACCEPTED_TYPES;
  const accept = acceptedTypes.join(',');

  const stopPseudoProgress = useCallback((id: string) => {
    const timerId = progressTimersRef.current.get(id);
    if (timerId != null) {
      window.clearInterval(timerId);
      progressTimersRef.current.delete(id);
    }
    progressTargetsRef.current.delete(id);
  }, []);

  const startPseudoProgress = useCallback((id: string, fileSize: number) => {
    stopPseudoProgress(id);

    const profile = getPseudoProgressProfile(fileSize);
    progressTargetsRef.current.set(id, profile.preWorkerTarget);

    const timerId = window.setInterval(() => {
      const target = progressTargetsRef.current.get(id);
      if (target == null) return;

      setFiles((prev) =>
        prev.map((file) => {
          if (file.id !== id || file.status !== 'compressing') return file;
          if (file.progress >= target) return file;

          const nextProgress = Math.min(
            file.progress + Math.max(1, Math.ceil((target - file.progress) / 10)),
            target
          );
          return { ...file, progress: nextProgress };
        })
      );
    }, profile.tickMs);

    progressTimersRef.current.set(id, timerId);
  }, [stopPseudoProgress]);

  const advancePseudoProgress = useCallback((id: string, fileSize: number) => {
    const profile = getPseudoProgressProfile(fileSize);
    progressTargetsRef.current.set(id, profile.postWorkerTarget);
  }, []);

  // ─── Initialize Worker ──────────────────────────────────────────────
  useEffect(() => {
    const worker = new Worker(
      new URL('../../workers/compressor.worker.ts', import.meta.url),
      { type: 'module' }
    );
    workerRef.current = worker;

    worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      const msg = e.data;
      switch (msg.type) {
        case 'progress':
          setFiles((prev) => {
            const currentFile = prev.find((f) => f.id === msg.id);
            if (currentFile) {
              advancePseudoProgress(msg.id, currentFile.originalSize);
            }
            return prev.map((f) =>
              f.id === msg.id
                ? {
                    ...f,
                    progress: Math.max(f.progress, msg.progress),
                    width: msg.width ?? f.width,
                    height: msg.height ?? f.height,
                  }
                : f
            );
          });
          break;
        case 'result': {
          stopPseudoProgress(msg.id);
          const blob = new Blob([msg.buffer], { type: msg.mimeType });
          const url = URL.createObjectURL(blob);
          setFiles((prev) =>
            prev.map((f) =>
              f.id === msg.id
                ? {
                  ...f,
                  status: 'completed',
                  progress: 100,
                  compressedSize: msg.compressedSize,
                  compressedUrl: url,
                  compressedBuffer: new Uint8Array(msg.buffer),
                }
                : f
            )
          );
          break;
        }
        case 'error':
          stopPseudoProgress(msg.id);
          setFiles((prev) =>
            prev.map((f) =>
              f.id === msg.id
                ? { ...f, status: 'error', errorMessage: msg.message }
                : f
            )
          );
          break;
      }
    };

    return () => {
      progressTimersRef.current.forEach((timerId) => window.clearInterval(timerId));
      progressTimersRef.current.clear();
      progressTargetsRef.current.clear();
      worker.terminate();
    };
  }, [advancePseudoProgress, stopPseudoProgress]);

  // ─── Queue Dispatcher: process one at a time ───────────────────────
  useEffect(() => {
    const isAnyCompressing = files.some((f) => f.status === 'compressing');
    if (isAnyCompressing) return;

    const nextWaiting = files.find((f) => f.status === 'waiting');
    if (!nextWaiting || !workerRef.current) return;

    // Mark as compressing
    setFiles((prev) =>
      prev.map((f) =>
        f.id === nextWaiting.id ? { ...f, status: 'compressing', progress: 5 } : f
      )
    );
    startPseudoProgress(nextWaiting.id, nextWaiting.originalSize);

    // Send raw bytes to the worker; decoding and profiling stay off the main thread.
    const processNext = async () => {
      try {
        const buffer = await nextWaiting.file.arrayBuffer();

        workerRef.current?.postMessage(
          {
            type: 'compress',
            id: nextWaiting.id,
            buffer,
            mimeType: getFileType(nextWaiting.file),
            fileName: nextWaiting.name,
            targetFormat: 'original',
            quality: useOptimal ? null : quality,
          },
          [buffer] // Transferable
        );
      } catch (err) {
        stopPseudoProgress(nextWaiting.id);
        const message = err instanceof Error
          ? err.message
          : copy?.errors.failedToProcess ?? 'Failed to process file';
        setFiles((prev) =>
          prev.map((f) =>
            f.id === nextWaiting.id ? { ...f, status: 'error', errorMessage: message } : f
          )
        );
      }
    };

    processNext();
  }, [files, quality, useOptimal, startPseudoProgress, stopPseudoProgress]);

  // ─── Add Files ─────────────────────────────────────────────────────
  const addFiles = useCallback((incoming: File[]) => {
    setFiles((prev) => {
      const remaining = MAX_FILES - prev.length;
      const toAdd = incoming.slice(0, Math.max(0, remaining));

      const newEntries: FileEntry[] = toAdd.map((file) => {
        const isOversize = file.size > MAX_FILE_SIZE;
        const isUnsupported = !acceptedTypes.includes(getFileType(file));
        const hasError = isOversize || isUnsupported;

        return {
          id: nextId(),
          file,
          name: file.name,
          originalSize: file.size,
          status: hasError ? 'error' : 'waiting',
          progress: 0,
          errorMessage: isOversize
            ? copy?.errors.exceedsLimit ?? 'Error: Exceeds 10MB limit'
            : isUnsupported
              ? copy?.errors.unsupportedFormat ?? 'Error: Unsupported format'
              : undefined,
        };
      });

      return [...prev, ...newEntries];
    });
  }, [acceptedTypes, copy?.errors]);

  const trySample = async () => {
    if (!sample || loadingSample.current || files.length >= MAX_FILES || sampleEntry) return;
    loadingSample.current = true;
    setSampleState('loading');
    try {
      const response = await fetch(sample.src, { mode: 'same-origin' });
      if (!response.ok || !response.headers.get('content-type')?.startsWith('image/jpeg')) {
        throw new Error('Sample image not available');
      }
      const blob = await response.blob();
      if (!blob.size || blob.size > MAX_FILE_SIZE) throw new Error('Invalid sample image');
      const file = new File([blob], 'best4img-sample.jpg', { type: 'image/jpeg' });
      addFiles([file]);
      setSampleFile(file);
      setSampleState('idle');
    } catch {
      setSampleState('error');
    } finally {
      loadingSample.current = false;
    }
  };

  // ─── Drag & Drop Handlers ──────────────────────────────────────────
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      const droppedFiles = Array.from(e.dataTransfer.files);
      addFiles(droppedFiles);
    },
    [addFiles]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files ? Array.from(e.target.files) : [];
      addFiles(selected);
      // Reset so the same file can be re-selected
      if (inputRef.current) inputRef.current.value = '';
    },
    [addFiles]
  );

  // ─── Download Handlers ─────────────────────────────────────────────
  const handleDownload = useCallback((entry: FileEntry) => {
    if (!entry.compressedUrl) return;
    const a = document.createElement('a');
    a.href = entry.compressedUrl;
    a.download = entry.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, []);

  const handleDownloadAll = useCallback(async () => {
    const completed = files.filter(
      (f) => f.status === 'completed' && f.compressedBuffer
    );
    if (completed.length === 0) return;

    const zip = new JSZip();
    for (const entry of completed) {
      if (entry.compressedBuffer) {
        zip.file(entry.name, entry.compressedBuffer);
      }
    }

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = copy?.zipName ?? 'best4img-compressed.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [files]);

  const hasCompleted = files.some((f) => f.status === 'completed');

  return (
    <>
      {/* Hero + Drop Zone */}
      <section className="w-full flex flex-col gap-8">
        {showHero && (
          <div className={isEasy ? 'text-left' : 'text-center'}>
            <h2 className={`font-bold tracking-tighter text-slate-900 ${isEasy ? 'text-3xl md:text-4xl' : 'text-5xl md:text-6xl'}`}>
              {copy?.heroTitle ?? 'Image Compressor'}
            </h2>
            <p className="text-slate-500 font-medium mt-2">
              {copy?.heroSubtitle ?? 'Supports JPG, PNG, WebP, and SVG for Free'}
            </p>
          </div>
        )}

        <div className="grid w-full gap-5 lg:grid-cols-[1fr_22rem] lg:items-start">
          <div className="flex min-w-0 flex-col gap-5">
            <DropZone
              onFilesSelect={addFiles}
              accept={accept}
              maxFiles={MAX_FILES}
              maxFileSize={MAX_FILE_SIZE}
              isEasy={isEasy}
              copy={{ dropTitle: copy?.dropTitle, dropHint: copy?.dropHint }}
            />

            {sample && (
              <div className="-mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                <button type="button" onClick={trySample}
                  disabled={sampleState === 'loading' || Boolean(sampleEntry) || files.length >= MAX_FILES}
                  className="min-h-11 rounded-lg border border-indigo-200 px-3 text-sm font-semibold text-indigo-800 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-55">
                  {sample.trySample}
                </button>
                {sampleState === 'error' && <p role="alert" className="text-sm text-red-700">{sample.error}</p>}
                <p role="status" className="text-sm text-slate-700">
                  {sampleState === 'loading' ? sample.loading
                    : sampleEntry?.status === 'completed' ? copy?.statuses.completed ?? 'Completed' : ''}
                </p>
              </div>
            )}

            {files.length > 0 && (
              <section className="w-full">
                <div className={isEasy ? 'space-y-3.5' : 'overflow-hidden rounded-xl border border-blue-100/30 bg-white/60 shadow-sm backdrop-blur-md'}>
                  {isEasy ? (
                    files.map((entry, i) => (
                      <FileRow key={entry.id} entry={entry} index={i} onDownload={handleDownload} variant={variant} copy={copy} />
                    ))
                  ) : (
                    <table className="w-full border-separate border-spacing-0 text-left">
                      <tbody className="text-xs font-medium">
                        {files.map((entry, i) => (
                          <FileRow key={entry.id} entry={entry} index={i} onDownload={handleDownload} variant={variant} copy={copy} />
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {sample && sampleEntry?.compressedUrl && (
                  <details className="mt-4 rounded-xl border border-slate-200 bg-white p-3">
                    <summary className="cursor-pointer rounded-md p-2 text-sm font-semibold text-indigo-800">{sample.compare}</summary>
                    <div className="grid grid-cols-2 gap-3 p-2">
                      {[{ src: sample.src, label: sample.original }, { src: sampleEntry.compressedUrl, label: sample.compressed }].map(({ src, label }) =>
                        <figure key={label} className="min-w-0">
                          <img src={src} alt={label} loading="lazy" width={sampleEntry.width} height={sampleEntry.height}
                            className="h-auto w-full rounded-md bg-slate-100" />
                          <figcaption className="mt-2 text-xs font-semibold text-slate-600">{label}</figcaption>
                        </figure>
                      )}
                    </div>
                  </details>
                )}

                <div className="mt-8 flex justify-start sm:justify-end">
                  <button
                    type="button"
                    onClick={handleDownloadAll}
                    disabled={!hasCompleted}
                    className={`flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold shadow-md transition-all ${
                      hasCompleted
                        ? 'cursor-pointer bg-[#3525cd] text-white hover:bg-[#24189d]'
                        : 'cursor-not-allowed bg-[#3525cd] text-white opacity-50'
                    }`}
                  >
                    <span className="material-symbols-outlined">folder_zip</span>
                    {copy?.downloadAll ?? 'Download All .ZIP'}
                  </button>
                </div>
              </section>
            )}
          </div>

          <aside className="flex flex-col rounded-xl border border-slate-200/70 bg-white/80 p-5 shadow-sm backdrop-blur-[2px]">
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              {copy?.settings?.title ?? 'Compression settings'}
            </h3>
            <div className="mt-5 grid grid-cols-2 gap-2">
              {[
                [true, copy?.settings?.optimal ?? 'Default optimization'],
                [false, copy?.settings?.custom ?? 'Custom'],
              ].map(([optimal, label]) => (
                <button
                  key={String(optimal)}
                  type="button"
                  onClick={() => setUseOptimal(optimal === true)}
                  className={`rounded-lg border px-3 py-3 text-sm font-bold transition-colors ${
                    useOptimal === optimal
                      ? 'border-[#3525cd] bg-indigo-50 text-[#3525cd]'
                      : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {useOptimal && (
              <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium leading-5 text-slate-500">
                {copy?.settings?.optimalHint ?? 'Uses the recommended settings tuned for each image type.'}
              </p>
            )}
            {!useOptimal && (
              <div className="mt-5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-bold text-slate-600">
                    {copy?.settings?.quality ?? 'Quality'}
                  </span>
                  <span className="text-sm font-bold text-[#3525cd]">{quality}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={quality}
                  onChange={(event) => setQuality(Number(event.target.value))}
                  className="mt-3 w-full accent-[#3525cd]"
                />
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  {copy?.settings?.qualityHint ?? 'Higher quality creates a larger file.'}
                </p>
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
