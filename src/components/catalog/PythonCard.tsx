"use client";

import { useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageCircle,
} from "lucide-react";
import type { PythonListing } from "@/types/python";
import {
  formatDobDisplay,
  formatRupiah,
  formatSexLabel,
  formatStatusLabel,
} from "@/lib/format";
import { getPythonWhatsAppUrl } from "@/lib/whatsapp";
import { Badge } from "@/components/ui/Badge";

interface PythonCardProps {
  python: PythonListing;
  onSelect: (python: PythonListing) => void;
}

const SWIPE_THRESHOLD_PX = 40;

export function PythonCard({ python, onSelect }: PythonCardProps) {
  const images =
    python.images.length > 0 ? python.images : ["/images/mascot-hero.avif"];
  const hasMultipleImages = images.length > 1;

  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStateRef = useRef<{
    active: boolean;
    lockedHorizontal: boolean;
    didDrag: boolean;
    startX: number;
    startY: number;
    pointerId: number | null;
  }>({
    active: false,
    lockedHorizontal: false,
    didDrag: false,
    startX: 0,
    startY: 0,
    pointerId: null,
  });

  const isAvailable = python.status === "available";
  const canShowPrice = python.show_price && python.price_idr !== null;
  const whatsappUrl = getPythonWhatsAppUrl(python);
  const safeIndex = Math.min(activeIndex, images.length - 1);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    dragStateRef.current = {
      active: true,
      lockedHorizontal: false,
      didDrag: false,
      startX: event.clientX,
      startY: event.clientY,
      pointerId: event.pointerId,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (!state.active || !hasMultipleImages) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.lockedHorizontal) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        state.active = false;
        return;
      }
      state.lockedHorizontal = true;
      state.didDrag = true;
      setIsDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Abaikan jika browser tidak mendukung capture
      }
    }

    const atFirstPullingRight = safeIndex === 0 && dx > 0;
    const atLastPullingLeft = safeIndex === images.length - 1 && dx < 0;
    const adjustedOffset =
      atFirstPullingRight || atLastPullingLeft ? dx * 0.3 : dx;

    setDragOffset(adjustedOffset);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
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

    let nextIndex = safeIndex;
    if (state.lockedHorizontal) {
      if (dragOffset <= -SWIPE_THRESHOLD_PX && safeIndex < images.length - 1) {
        nextIndex = safeIndex + 1;
        setActiveIndex(nextIndex);
      } else if (dragOffset >= SWIPE_THRESHOLD_PX && safeIndex > 0) {
        nextIndex = safeIndex - 1;
        setActiveIndex(nextIndex);
      }
    } else if (!state.didDrag) {
      // Tap / klik tanpa geser -> masuk ke detail item
      onSelect(python);
    }

    dragStateRef.current = {
      active: false,
      lockedHorizontal: false,
      didDrag: false,
      startX: 0,
      startY: 0,
      pointerId: null,
    };
    setIsDragging(false);
    setDragOffset(0);
  }

  function handlePointerCancel(event: PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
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
    dragStateRef.current = {
      active: false,
      lockedHorizontal: false,
      didDrag: false,
      startX: 0,
      startY: 0,
      pointerId: null,
    };
    setIsDragging(false);
    setDragOffset(0);
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-brand-ink/15 bg-brand-bg shadow-sm transition hover:-translate-y-0.5 hover:border-brand-ink/25 hover:shadow-md">
      {/* Carousel Foto 1:1 (Tahan & geser untuk ganti foto, klik untuk buka penuh) */}
      <div
        role="region"
        aria-label={`Galeri foto ${python.code_id} ${python.morph_name}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className={`relative aspect-square w-full overflow-hidden bg-brand-surface select-none touch-pan-y ${
          hasMultipleImages
            ? isDragging
              ? "cursor-grabbing"
              : "cursor-grab"
            : "cursor-pointer"
        }`}
      >
        <div
          className={`flex h-full w-full ${
            isDragging ? "" : "transition-transform duration-300 ease-out"
          }`}
          style={{
            transform: `translate3d(calc(-${safeIndex * 100}% + ${dragOffset}px), 0, 0)`,
          }}
        >
          {images.map((imgUrl, idx) => (
            <div
              key={`${imgUrl}-${idx}`}
              className="relative h-full w-full shrink-0"
            >
              <Image
                src={imgUrl}
                alt={`${python.code_id} — ${python.morph_name} (Foto ${idx + 1})`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                draggable={false}
                className="pointer-events-none select-none object-cover"
              />
            </div>
          ))}
        </div>

        {/* Badge Status & Sex */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <Badge
            variant={isAvailable ? "available" : "sold"}
            className="shadow-sm"
          >
            {formatStatusLabel(python.status)}
          </Badge>
        </div>

        <div className="pointer-events-none absolute right-3 top-3">
          <span className="inline-flex items-center rounded-full border border-brand-ink/10 bg-white/95 px-2.5 py-0.5 text-xs font-bold text-brand-ink shadow-sm backdrop-blur-xs">
            {formatSexLabel(python.sex)}
          </span>
        </div>

        {/* Tombol Panah Navigasi Foto (Desktop Hover & Aksesibilitas) */}
        {hasMultipleImages && (
          <>
            {safeIndex > 0 && (
              <button
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                aria-label="Foto sebelumnya"
                className="absolute left-2.5 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-brand-ink shadow-sm transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}

            {safeIndex < images.length - 1 && (
              <button
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() =>
                  setActiveIndex((prev) =>
                    Math.min(images.length - 1, prev + 1),
                  )
                }
                aria-label="Foto berikutnya"
                className="absolute right-2.5 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-1.5 text-brand-ink shadow-sm transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </>
        )}

        {/* Indikator Slide Dots (Tengah Bawah — Touch Target >= 24x24px) */}
        {hasMultipleImages && (
          <div className="absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-brand-ink/65 px-1.5 py-0.5 backdrop-blur-xs">
            {images.map((_, idx) => {
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={`dot-${idx}`}
                  type="button"
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Pindah ke foto ${idx + 1}`}
                  className="flex h-6 w-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                >
                  <span
                    className={`h-1.5 rounded-full transition-all ${
                      isCurrent
                        ? "w-4 bg-brand-gold"
                        : "w-1.5 bg-white/70 hover:bg-white"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Isi Kartu */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wide text-brand-ink-muted">
            {python.code_id}
          </span>
          <button
            type="button"
            onClick={() => onSelect(python)}
            className="inline-flex min-h-[28px] items-center gap-1 text-xs font-bold text-brand-orange-text transition hover:underline"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Lihat Detail</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelect(python)}
          className="mt-1 text-left focus:outline-none"
        >
          <h3 className="font-heading text-lg font-semibold leading-snug text-brand-ink transition group-hover:text-brand-orange-text sm:text-xl">
            {python.morph_name}
          </h3>
        </button>

        {/* Pill Tags Gen Visual & Het */}
        {(python.visual_genes.length > 0 || python.het_genes.length > 0) && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {python.visual_genes.map((gene, idx) => (
              <Badge key={`vis-${gene}-${idx}`} variant="visual">
                {gene}
              </Badge>
            ))}
            {python.het_genes.map((gene, idx) => (
              <Badge key={`het-${gene}-${idx}`} variant="het">
                {gene}
              </Badge>
            ))}
          </div>
        )}

        {/* Ringkasan Spesifikasi Singkat */}
        <p className="mt-3 rounded-xl bg-brand-surface px-3 py-2 text-xs font-semibold text-brand-ink-muted">
          {formatDobDisplay(python.dob, "short")} • {python.weight_grams}g •{" "}
          {python.feeding_habit}
        </p>

        {/* Harga Kondisional & Tombol CTA */}
        <div className="mt-auto pt-4">
          <div className="mb-3 border-t border-brand-ink/10 pt-3">
            {canShowPrice && python.price_idr !== null ? (
              <p className="font-heading text-lg font-semibold text-brand-ink">
                {formatRupiah(python.price_idr)}
              </p>
            ) : (
              <p className="text-sm font-bold text-brand-ink-muted">
                Tanya Harga / Nego via WA
              </p>
            )}
          </div>

          {isAvailable ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-4 py-2.5 text-sm font-bold text-brand-ink shadow-sm transition hover:bg-brand-orange/90"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Tanya / Nego via WA</span>
            </a>
          ) : (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full border border-brand-ink/20 bg-brand-surface px-4 py-2.5 text-sm font-bold text-brand-ink transition hover:bg-brand-peach/30"
            >
              <MessageCircle className="h-4 w-4 text-brand-ink-muted" />
              <span>Tanya Project Serupa via WA</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
