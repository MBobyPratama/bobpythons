"use client";

import Image from "next/image";
import { Camera, Eye, MessageCircle } from "lucide-react";
import type { PythonListing } from "@/types/python";
import {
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

export function PythonCard({ python, onSelect }: PythonCardProps) {
  const isAvailable = python.status === "available";
  const primaryImage = python.images[0] ?? "/images/mascot-hero.avif";
  const canShowPrice = python.show_price && python.price_idr !== null;
  const whatsappUrl = getPythonWhatsAppUrl(python);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-brand-ink/15 bg-brand-bg shadow-sm transition hover:-translate-y-0.5 hover:border-brand-ink/25 hover:shadow-md">
      {/* Foto Utama (Klik untuk membuka detail) */}
      <button
        type="button"
        onClick={() => onSelect(python)}
        aria-label={`Lihat detail ${python.code_id} ${python.morph_name}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-brand-surface text-left focus:outline-none"
      >
        <Image
          src={primaryImage}
          alt={`${python.code_id} — ${python.morph_name}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
        />

        {/* Badge Status & Sex */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <Badge
            variant={isAvailable ? "available" : "sold"}
            className="shadow-sm"
          >
            {formatStatusLabel(python.status)}
          </Badge>
        </div>

        <div className="absolute right-3 top-3">
          <span className="inline-flex items-center rounded-full border border-brand-ink/10 bg-white/95 px-2.5 py-0.5 text-xs font-bold text-brand-ink shadow-sm backdrop-blur-xs">
            {formatSexLabel(python.sex)}
          </span>
        </div>

        {python.images.length > 1 && (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-brand-ink/75 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
            <Camera className="h-3 w-3" />
            <span>{python.images.length}</span>
          </span>
        )}
      </button>

      {/* Isi Kartu */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wide text-brand-ink-muted">
            {python.code_id}
          </span>
          <button
            type="button"
            onClick={() => onSelect(python)}
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange transition hover:underline"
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
          <h3 className="font-heading text-lg font-semibold leading-snug text-brand-ink transition group-hover:text-brand-orange sm:text-xl">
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
          {python.dob} • {python.weight_grams}g • {python.feeding_habit}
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
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-orange/90"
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
