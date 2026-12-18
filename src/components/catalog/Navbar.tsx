import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import {
  getGeneralWhatsAppUrl,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
} from "@/lib/whatsapp";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-ink/10 bg-brand-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          aria-label="BoBPythons.id — Kembali ke Beranda"
          className="block w-32 shrink-0 transition hover:opacity-90 sm:w-40"
        >
          <Image
            src="/images/logo-header.avif"
            alt="Logo BoBPythons.id"
            width={320}
            height={180}
            sizes="(max-width: 640px) 128px, 160px"
            loading="eager"
            className="h-auto w-full object-contain"
          />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="flex shrink-0 items-center gap-2 sm:gap-3"
        >
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${INSTAGRAM_HANDLE}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-ink/15 bg-brand-surface px-3 py-2 text-xs font-bold text-brand-ink transition hover:border-brand-ink/30 hover:bg-brand-peach/30 sm:px-4 sm:text-sm"
          >
            <InstagramIcon className="h-4 w-4 text-brand-ink" />
            <span className="hidden sm:inline">{INSTAGRAM_HANDLE}</span>
          </a>

          <div className="group relative inline-flex shrink-0">
            <div className="pointer-events-none absolute bottom-[calc(100%-6px)] left-1/2 z-0 h-20 w-20 -translate-x-1/2 transition-transform duration-200 group-hover:-translate-y-1 sm:bottom-[calc(100%-7px)] sm:h-24 sm:w-24">
              <Image
                src="/images/mascot-peeking.avif"
                alt=""
                aria-hidden="true"
                width={96}
                height={96}
                sizes="(max-width: 640px) 80px, 96px"
                loading="eager"
                className="h-full w-full object-contain"
              />
            </div>

            <a
              href={getGeneralWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-brand-orange px-3.5 py-2 text-xs font-bold text-brand-ink shadow-sm transition hover:bg-brand-orange/90 sm:px-4 sm:text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat WA</span>
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
