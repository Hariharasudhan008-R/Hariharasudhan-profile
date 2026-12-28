import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Loader2, ZoomIn, ZoomOut } from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfCanvasViewerProps {
  src: string;
  className?: string;
  title?: string;
}

export function PdfCanvasViewer({ src, className = '', title = 'PDF Document' }: PdfCanvasViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  // Track available width so pages fit cleanly inside modals and panels
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.max(0, el.clientWidth - 32);
      setContainerWidth(next);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

function decodeDataUrlToBytes(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(',');
  const header = commaIdx >= 0 ? dataUrl.slice(0, commaIdx) : '';
  const body = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  if (/;base64/i.test(header)) {
    const clean = body.replace(/\s+/g, '');
    const binary = window.atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  const decoded = decodeURIComponent(body);
  return new TextEncoder().encode(decoded);
}

  // Load PDF bytes from either data: URL (direct base64 decode) or HTTP URL
  useEffect(() => {
    let cancelled = false;
    let loadedTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    let activeDoc: pdfjsLib.PDFDocumentProxy | null = null;

    setLoading(true);
    setError(null);
    setPdfDoc(null);
    setPageCount(0);

    (async () => {
      try {
        let dataBytes: Uint8Array;
        if (src.startsWith('data:')) {
          dataBytes = decodeDataUrlToBytes(src);
        } else {
          const res = await fetch(src);
          if (!res.ok) {
            throw new Error(`Could not load PDF (status ${res.status}).`);
          }
          const buf = await res.arrayBuffer();
          dataBytes = new Uint8Array(buf);
        }
        if (cancelled) return;

        loadedTask = pdfjsLib.getDocument({ data: dataBytes });
        activeDoc = await loadedTask.promise;
        if (cancelled) {
          await loadedTask.destroy();
          return;
        }
        setPdfDoc(activeDoc);
        setPageCount(activeDoc.numPages);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to preview PDF document.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (loadedTask) {
        loadedTask.destroy().catch(() => undefined);
      } else if (activeDoc) {
        activeDoc.cleanup();
      }
    };
  }, [src]);

  // Render pages onto canvases inside the scroll container
  useEffect(() => {
    const wrapper = containerRef.current?.querySelector('[data-pdf-pages]');
    if (!pdfDoc || !wrapper || containerWidth <= 0) return;

    let cancelled = false;
    const renderTasks: pdfjsLib.RenderTask[] = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    (async () => {
      const targetWidth = Math.min(containerWidth, 920) * zoom;
      const canvases: HTMLCanvasElement[] = [];

      for (let num = 1; num <= pdfDoc.numPages; num++) {
        if (cancelled) return;
        const page = await pdfDoc.getPage(num);
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = targetWidth / baseViewport.width;
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        canvas.className = 'block bg-white shadow-lg rounded-sm max-w-none';
        canvas.setAttribute('aria-label', `${title} — page ${num}`);

        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        ctx.scale(dpr, dpr);

        const task = page.render({ canvas, canvasContext: ctx, viewport });
        renderTasks.push(task);
        await task.promise;
        if (cancelled) return;
        canvases.push(canvas);
      }

      if (!cancelled) {
        wrapper.replaceChildren(...canvases);
      }
    })().catch((err) => {
      if (!cancelled && err?.name !== 'RenderingCancelledException') {
        setError('Unable to render PDF pages.');
      }
    });

    return () => {
      cancelled = true;
      for (const task of renderTasks) {
        try {
          task.cancel();
        } catch {
          // Ignore cancelled tasks
        }
      }
    };
  }, [pdfDoc, containerWidth, zoom, title]);

  return (
    <div className={`flex flex-col bg-neutral-900/95 overflow-hidden ${className}`}>
      {pageCount > 0 && (
        <div className="flex items-center justify-between px-4 py-2 border-b border-line/70 bg-surface text-xs text-ink-muted shrink-0">
          <span className="font-mono-tabular">
            {pageCount} {pageCount === 1 ? 'page' : 'pages'}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
              className="w-7 h-7 rounded border border-line inline-flex items-center justify-center hover:text-ink hover:bg-surface-muted transition-colors"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="px-2 h-7 rounded border border-line font-mono-tabular hover:text-ink hover:bg-surface-muted transition-colors"
              title="Reset zoom"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
              className="w-7 h-7 rounded border border-line inline-flex items-center justify-center hover:text-ink hover:bg-surface-muted transition-colors"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div ref={containerRef} className="flex-1 overflow-auto p-4">
        {loading && (
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center gap-2 text-xs text-neutral-300">
            <Loader2 className="h-5 w-5 animate-spin text-accent" />
            <span>Rendering PDF preview...</span>
          </div>
        )}

        {error && !loading && (
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center gap-2 text-center px-6">
            <p className="text-sm text-neutral-200 font-medium">Preview unavailable</p>
            <p className="text-xs text-neutral-400">{error} Use the Download button above to save and view the file.</p>
          </div>
        )}

        <div
          data-pdf-pages
          className={`flex flex-col items-center gap-4 ${loading || error ? 'hidden' : ''}`}
        />
      </div>
    </div>
  );
}
