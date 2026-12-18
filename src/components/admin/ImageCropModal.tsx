"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import {
  Check,
  Loader2,
  Move,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { lockBodyScroll } from "@/lib/scrollLock";
import { Button } from "@/components/ui/Button";

interface ImageCropModalProps {
  imageSrc: string | null;
  fileName?: string;
  queuePosition?: { current: number; total: number };
  onCancel: () => void;
  onConfirm: (croppedFile: File) => Promise<void> | void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.05;
const OUTPUT_MAX_SIZE = 1200;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function getTouchDistance(
  p1: { x: number; y: number },
  p2: { x: number; y: number },
): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.hypot(dx, dy);
}

export function ImageCropModal({
  imageSrc,
  fileName,
  queuePosition,
  onCancel,
  onConfirm,
}: ImageCropModalProps) {
  if (!imageSrc) return null;

  return (
    <ImageCropDialog
      key={imageSrc}
      imageSrc={imageSrc}
      fileName={fileName}
      queuePosition={queuePosition}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}

interface ImageCropDialogProps {
  imageSrc: string;
  fileName?: string;
  queuePosition?: { current: number; total: number };
  onCancel: () => void;
  onConfirm: (croppedFile: File) => Promise<void> | void;
}

function ImageCropDialog({
  imageSrc,
  fileName = "python-photo",
  queuePosition,
  onCancel,
  onConfirm,
}: ImageCropDialogProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const [boxSize, setBoxSize] = useState(320);
  const [naturalSize, setNaturalSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Track active pointers for single-pointer pan & two-finger pinch zoom
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragOriginRef = useRef<{
    startX: number;
    startY: number;
    originOffsetX: number;
    originOffsetY: number;
  } | null>(null);
  const pinchOriginRef = useRef<{
    initialDistance: number;
    initialZoom: number;
  } | null>(null);

  useEffect(() => lockBodyScroll(), []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setBoxSize(rect.width);
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isProcessing) {
        event.stopPropagation();
        onCancel();
      }
    }
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [onCancel, isProcessing]);

  const baseScale = naturalSize
    ? Math.max(boxSize / naturalSize.width, boxSize / naturalSize.height)
    : 1;

  function clampOffsetForZoom(
    nextX: number,
    nextY: number,
    targetZoom: number,
  ): { x: number; y: number } {
    if (!naturalSize) return { x: 0, y: 0 };
    const scaledW = naturalSize.width * baseScale * targetZoom;
    const scaledH = naturalSize.height * baseScale * targetZoom;
    const maxOffsetX = Math.max(0, (scaledW - boxSize) / 2);
    const maxOffsetY = Math.max(0, (scaledH - boxSize) / 2);
    return {
      x: clamp(nextX, -maxOffsetX, maxOffsetX),
      y: clamp(nextY, -maxOffsetY, maxOffsetY),
    };
  }

  function applyZoom(rawZoom: number) {
    const nextZoom = clamp(Math.round(rawZoom * 100) / 100, MIN_ZOOM, MAX_ZOOM);
    setZoom((prevZoom) => {
      const ratio = prevZoom > 0 ? nextZoom / prevZoom : 1;
      setOffset((prevOffset) =>
        clampOffsetForZoom(prevOffset.x * ratio, prevOffset.y * ratio, nextZoom),
      );
      return nextZoom;
    });
  }

  useEffect(() => {
    applyZoomRef.current = applyZoom;
  });

  function handleReset() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (isProcessing || !naturalSize) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (pointersRef.current.size === 1) {
      setIsDragging(true);
      dragOriginRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        originOffsetX: offset.x,
        originOffsetY: offset.y,
      };
      pinchOriginRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      pinchOriginRef.current = {
        initialDistance: getTouchDistance(pts[0], pts[1]),
        initialZoom: zoom,
      };
      dragOriginRef.current = null;
    }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(event.pointerId) || !naturalSize) return;

    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (pointersRef.current.size === 2 && pinchOriginRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const currentDist = getTouchDistance(pts[0], pts[1]);
      if (pinchOriginRef.current.initialDistance > 0) {
        const nextZoom =
          pinchOriginRef.current.initialZoom *
          (currentDist / pinchOriginRef.current.initialDistance);
        applyZoom(nextZoom);
      }
      return;
    }

    if (pointersRef.current.size === 1 && dragOriginRef.current) {
      const dx = event.clientX - dragOriginRef.current.startX;
      const dy = event.clientY - dragOriginRef.current.startY;
      setOffset(
        clampOffsetForZoom(
          dragOriginRef.current.originOffsetX + dx,
          dragOriginRef.current.originOffsetY + dy,
          zoom,
        ),
      );
    }
  }

  function handlePointerUpOrCancel(event: PointerEvent<HTMLDivElement>) {
    pointersRef.current.delete(event.pointerId);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Abaikan jika capture sudah dilepas
      }
    }

    if (pointersRef.current.size === 0) {
      setIsDragging(false);
      dragOriginRef.current = null;
      pinchOriginRef.current = null;
    } else if (pointersRef.current.size === 1) {
      const [remaining] = Array.from(pointersRef.current.values());
      dragOriginRef.current = {
        startX: remaining.x,
        startY: remaining.y,
        originOffsetX: offset.x,
        originOffsetY: offset.y,
      };
      pinchOriginRef.current = null;
    }
  }

  const applyZoomRef = useRef<(rawZoom: number) => void>(() => {});
  const zoomRef = useRef(zoom);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    function handleNativeWheel(event: globalThis.WheelEvent) {
      if (isProcessing || !naturalSize) return;
      event.preventDefault();
      const delta = event.deltaY < 0 ? 0.12 : -0.12;
      applyZoomRef.current(zoomRef.current + delta);
    }

    el.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleNativeWheel);
    };
  }, [isProcessing, naturalSize]);

  async function handleConfirmCrop() {
    const imgEl = imageRef.current;
    if (!imgEl || !naturalSize || isProcessing) return;

    setErrorMessage(null);
    setIsProcessing(true);

    try {
      const totalScale = baseScale * zoom;
      const scaledW = naturalSize.width * totalScale;
      const scaledH = naturalSize.height * totalScale;

      const clampedOffset = clampOffsetForZoom(offset.x, offset.y, zoom);
      const cropLeftDisp = scaledW / 2 - clampedOffset.x - boxSize / 2;
      const cropTopDisp = scaledH / 2 - clampedOffset.y - boxSize / 2;

      const srcX = clamp(cropLeftDisp / totalScale, 0, naturalSize.width);
      const srcY = clamp(cropTopDisp / totalScale, 0, naturalSize.height);
      const srcSize = clamp(
        boxSize / totalScale,
        1,
        Math.min(naturalSize.width - srcX, naturalSize.height - srcY),
      );

      const outputSize = Math.min(
        OUTPUT_MAX_SIZE,
        Math.max(600, Math.round(srcSize)),
      );

      const canvas = document.createElement("canvas");
      canvas.width = outputSize;
      canvas.height = outputSize;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Browser tidak mendukung pemrosesan gambar.");
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        imgEl,
        srcX,
        srcY,
        srcSize,
        srcSize,
        0,
        0,
        outputSize,
        outputSize,
      );

      // Ekspor ke WebP kualitas tinggi (fallback JPEG jika browser tidak mendukung WebP)
      let blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", 0.9),
      );
      let mimeType = "image/webp";
      let ext = "webp";

      if (!blob || blob.type !== "image/webp") {
        blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", 0.92),
        );
        mimeType = "image/jpeg";
        ext = "jpg";
      }

      if (!blob) {
        throw new Error("Gagal memproses hasil potongan foto.");
      }

      const cleanBaseName = fileName.replace(/\.[^.]+$/, "") || "python-photo";
      const croppedFile = new File([blob], `${cleanBaseName}.${ext}`, {
        type: mimeType,
        lastModified: Date.now(),
      });

      await onConfirm(croppedFile);
    } catch {
      setErrorMessage(
        "Gagal memproses foto. Pastikan format gambar valid lalu coba kembali.",
      );
      setIsProcessing(false);
    }
  }

  const clampedPreviewOffset = clampOffsetForZoom(offset.x, offset.y, zoom);
  const displayWidth = naturalSize ? naturalSize.width * baseScale * zoom : 0;
  const displayHeight = naturalSize ? naturalSize.height * baseScale * zoom : 0;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-brand-ink/70 backdrop-blur-[2px]"
        onClick={() => {
          if (!isProcessing) onCancel();
        }}
      />

      {/* Dialog Box */}
      <div className="relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-brand-ink/15 bg-brand-bg shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-brand-ink/10 px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3
                id="crop-modal-title"
                className="font-heading text-lg font-semibold text-brand-ink sm:text-xl"
              >
                Atur Posisi &amp; Zoom Foto
              </h3>
              {queuePosition && queuePosition.total > 1 && (
                <span className="rounded-full bg-brand-gold px-2.5 py-0.5 text-[11px] font-bold text-brand-ink">
                  {queuePosition.current} / {queuePosition.total}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-brand-ink-muted">
              Rasio terkunci <strong>1:1</strong>. Geser foto untuk memposisikan
              ular dan atur zoom sesuai keinginan.
            </p>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={onCancel}
            aria-label="Tutup pengatur foto"
            className="rounded-full p-1.5 text-brand-ink/60 transition hover:bg-brand-surface hover:text-brand-ink disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {errorMessage && (
            <div
              role="alert"
              className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
            >
              {errorMessage}
            </div>
          )}

          {/* Area Viewport Crop 1:1 */}
          <div className="mx-auto w-full max-w-[360px]">
            <div
              ref={viewportRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUpOrCancel}
              onPointerCancel={handlePointerUpOrCancel}
              className={`relative aspect-square w-full overflow-hidden rounded-2xl border-2 border-brand-orange bg-brand-ink/90 select-none touch-none ${
                isDragging ? "cursor-grabbing" : "cursor-grab"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imageRef}
                src={imageSrc}
                alt="Pratinjau atur foto Ball Python"
                crossOrigin="anonymous"
                draggable={false}
                onLoad={(event) => {
                  const target = event.currentTarget;
                  if (target.naturalWidth > 0 && target.naturalHeight > 0) {
                    setNaturalSize({
                      width: target.naturalWidth,
                      height: target.naturalHeight,
                    });
                    setZoom(1);
                    setOffset({ x: 0, y: 0 });
                  }
                }}
                onError={() => {
                  setErrorMessage(
                    "Gagal memuat gambar untuk disesuaikan. Coba pilih file ulang.",
                  );
                }}
                style={
                  naturalSize
                    ? {
                        width: `${displayWidth}px`,
                        height: `${displayHeight}px`,
                        maxWidth: "none",
                        maxHeight: "none",
                        transform: `translate3d(calc(-50% + ${clampedPreviewOffset.x}px), calc(-50% + ${clampedPreviewOffset.y}px), 0)`,
                      }
                    : undefined
                }
                className={`pointer-events-none absolute left-1/2 top-1/2 select-none ${
                  naturalSize ? "opacity-100" : "opacity-0"
                }`}
              />

              {!naturalSize && !errorMessage && (
                <div className="flex h-full w-full items-center justify-center text-white">
                  <Loader2 className="h-7 w-7 animate-spin text-brand-gold" />
                </div>
              )}

              {/* Garis Bantu Rule-of-Thirds */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 transition-opacity ${
                  isDragging ? "opacity-80" : "opacity-35"
                }`}
              >
                <div className="border-b border-r border-white/50" />
                <div className="border-b border-r border-white/50" />
                <div className="border-b border-white/50" />
                <div className="border-b border-r border-white/50" />
                <div className="border-b border-r border-white/50" />
                <div className="border-b border-white/50" />
                <div className="border-r border-white/50" />
                <div className="border-r border-white/50" />
                <div />
              </div>

              {/* Badge Rasio Fix 1:1 */}
              <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-brand-ink/75 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                <Move className="h-3 w-3 text-brand-gold" />
                <span>Rasio 1:1 (Terkunci)</span>
              </span>
            </div>

            {/* Kontrol Zoom */}
            <div className="mt-4 space-y-2.5 rounded-2xl border border-brand-ink/10 bg-brand-surface p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-brand-ink">
                <span>Zoom ({Math.round(zoom * 100)}%)</span>
                <button
                  type="button"
                  disabled={isProcessing || (zoom === 1 && offset.x === 0 && offset.y === 0)}
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-brand-orange-text transition hover:bg-brand-peach/30 disabled:opacity-40"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={isProcessing || zoom <= MIN_ZOOM}
                  onClick={() => applyZoom(zoom - 0.15)}
                  aria-label="Perkecil zoom"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-ink/15 bg-brand-bg text-brand-ink transition hover:bg-brand-peach/30 disabled:opacity-40"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>

                <input
                  type="range"
                  aria-label="Atur tingkat zoom foto"
                  min={MIN_ZOOM}
                  max={MAX_ZOOM}
                  step={ZOOM_STEP}
                  value={zoom}
                  disabled={isProcessing || !naturalSize}
                  onChange={(event) => applyZoom(Number(event.target.value))}
                  className="h-2 w-full cursor-pointer accent-brand-orange disabled:opacity-50"
                />

                <button
                  type="button"
                  disabled={isProcessing || zoom >= MAX_ZOOM}
                  onClick={() => applyZoom(zoom + 0.15)}
                  aria-label="Perbesar zoom"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-ink/15 bg-brand-bg text-brand-ink transition hover:bg-brand-peach/30 disabled:opacity-40"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>

              <p className="text-center text-[11px] text-brand-ink-muted">
                Geser foto untuk mengatur fokus • Scroll mouse atau cubit 2 jari
                untuk zoom
              </p>
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="mt-5 flex flex-col-reverse gap-2.5 border-t border-brand-ink/10 pt-4 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              disabled={isProcessing}
              onClick={onCancel}
            >
              Batal
            </Button>
            <Button
              variant="primary"
              disabled={!naturalSize}
              isLoading={isProcessing}
              onClick={() => {
                void handleConfirmCrop();
              }}
            >
              <Check className="h-4 w-4" />
              <span>
                {queuePosition && queuePosition.current < queuePosition.total
                  ? "Terapkan & Foto Berikutnya"
                  : "Terapkan & Unggah"}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
