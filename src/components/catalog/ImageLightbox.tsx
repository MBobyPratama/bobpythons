"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { lockBodyScroll } from "@/lib/scrollLock";

interface ImageLightboxProps {
  images: string[];
  initialIndex: number | null;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

export function ImageLightbox({
  images,
  initialIndex,
  title,
  subtitle,
  onClose,
}: ImageLightboxProps) {
  if (initialIndex === null || images.length === 0) return null;

  const safeInitial = Math.max(0, Math.min(initialIndex, images.length - 1));

  return (
    <ImageLightboxDialog
      key={`${title}-${safeInitial}-${images.length}`}
      images={images}
      initialIndex={safeInitial}
      title={title}
      subtitle={subtitle}
      onClose={onClose}
    />
  );
}

interface ImageLightboxDialogProps {
  images: string[];
  initialIndex: number;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

const SWIPE_THRESHOLD_PX = 45;

function ImageLightboxDialog({
  images,
  initialIndex,
  title,
  subtitle,
  onClose,
}: ImageLightboxDialogProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStateRef = useRef<{
    active: boolean;
    lockedHorizontal: boolean;
    startX: number;
    startY: number;
    pointerId: number | null;
  }>({
    active: false,
    lockedHorizontal: false,
    startX: 0,
    startY: 0,
    pointerId: null,
  });

  const canNavigate = images.length > 1;

  useEffect(() => lockBodyScroll(), []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      } else if (event.key === "ArrowRight" && images.length > 1) {
        event.stopPropagation();
        setActiveIndex((prev) => (prev + 1) % images.length);
      } else if (event.key === "ArrowLeft" && images.length > 1) {
        event.stopPropagation();
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    }

    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [onClose, images.length]);

  function goPrev() {
    if (!canNavigate) return;
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  }

  function goNext() {
    if (!canNavigate) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !canNavigate) return;
    dragStateRef.current = {
      active: true,
      lockedHorizontal: false,
      startX: event.clientX,
      startY: event.clientY,
      pointerId: event.pointerId,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (!state.active || !canNavigate) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.lockedHorizontal) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        state.active = false;
        return;
      }
      state.lockedHorizontal = true;
      setIsDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Abaikan jika browser tidak mendukung capture pada pointer ini
      }
    }

    const atFirstPullingRight = activeIndex === 0 && dx > 0;
    const atLastPullingLeft = activeIndex === images.length - 1 && dx < 0;
    const adjustedOffset =
      atFirstPullingRight || atLastPullingLeft ? dx * 0.3 : dx;

    setDragOffset(adjustedOffset);
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (!state.active) return;

    if (
      state.lockedHorizontal &&
      state.pointerId !== null &&
      event.currentTarget.hasPointerCapture(state.pointerId)
    ) {
      try {
        event.currentTarget.releasePointerCapture(state.pointerId);
      } catch {
        // Abaikan
      }
    }

    if (state.lockedHorizontal) {
      if (dragOffset <= -SWIPE_THRESHOLD_PX && activeIndex < images.length - 1) {
        setActiveIndex((prev) => prev + 1);
      } else if (dragOffset >= SWIPE_THRESHOLD_PX && activeIndex > 0) {
        setActiveIndex((prev) => prev - 1);
      }
    }

    dragStateRef.current = {
      active: false,
      lockedHorizontal: false,
      startX: 0,
      startY: 0,
      pointerId: null,
    };
    setIsDragging(false);
    setDragOffset(0);
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col bg-brand-ink/95 text-white backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Tampilan penuh foto ${title}`}
    >
      {/* Header Lightbox */}
      <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="min-w-0">
          {subtitle && (
            <span className="block text-xs font-bold tracking-wide text-brand-peach">
              {subtitle}
            </span>
          )}
          <h3 className="truncate font-heading text-base font-semibold text-white sm:text-lg">
            {title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {canNavigate && (
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white">
              {activeIndex + 1} / {images.length}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tampilan foto penuh"
            className="rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Area Slide Foto Penuh (Dapat Di-hold & Geser) */}
      <div
        className={`relative flex-1 overflow-hidden select-none touch-pan-y ${
          canNavigate
            ? isDragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : ""
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div
          className={`flex h-full w-full ${
            isDragging ? "" : "transition-transform duration-300 ease-out"
          }`}
          style={{
            transform: `translate3d(calc(-${activeIndex * 100}% + ${dragOffset}px), 0, 0)`,
          }}
        >
          {images.map((imgUrl, idx) => (
            <div
              key={`${imgUrl}-${idx}`}
              className="relative flex h-full w-full shrink-0 items-center justify-center p-4 sm:p-10"
            >
              <div className="relative h-full w-full max-w-5xl">
                <Image
                  src={imgUrl}
                  alt={`${title} — Foto ${idx + 1}`}
                  fill
                  sizes="100vw"
                  draggable={false}
                  priority={idx === activeIndex}
                  className="pointer-events-none select-none object-contain"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Tombol Panah Kiri / Kanan */}
        {canNavigate && (
          <>
            <button
              type="button"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={goPrev}
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white backdrop-blur-xs transition hover:bg-white/30 sm:left-5 sm:p-3"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
            <button
              type="button"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={goNext}
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/15 p-2.5 text-white backdrop-blur-xs transition hover:bg-white/30 sm:right-5 sm:p-3"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </>
        )}
      </div>

      {/* Footer Lightbox: Petunjuk Geser & Strip Thumbnail */}
      <div className="px-4 pb-5 pt-2 sm:px-6">
        {canNavigate ? (
          <div className="mx-auto flex max-w-md flex-col items-center gap-2.5">
            <div className="flex items-center justify-center gap-2">
              {images.map((imgUrl, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={`lb-thumb-${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Lihat foto ${idx + 1}`}
                    className={`relative h-12 w-12 overflow-hidden rounded-xl border-2 transition sm:h-14 sm:w-14 ${
                      isSelected
                        ? "scale-105 border-brand-orange ring-2 ring-brand-orange/40"
                        : "border-white/25 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] font-semibold text-white/60">
              Tahan &amp; geser foto atau gunakan tombol panah untuk berpindah
            </p>
          </div>
        ) : (
          <p className="text-center text-xs font-semibold text-white/60">
            Tekan ESC atau tombol tutup (×) untuk kembali
          </p>
        )}
      </div>
    </div>
  );
}
