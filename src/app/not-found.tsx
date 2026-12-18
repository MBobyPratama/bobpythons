import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/catalog/Navbar";
import { Footer } from "@/components/catalog/Footer";
import { getGeneralWhatsAppUrl } from "@/lib/whatsapp";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-brand-bg">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-lg rounded-3xl border border-brand-ink/15 bg-brand-surface p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto mb-5 h-44 w-44 sm:h-52 sm:w-52">
            <Image
              src="/images/mascot-404.avif"
              alt="Halaman tidak ditemukan — Maskot BoBPythons.id"
              width={416}
              height={416}
              sizes="(max-width: 640px) 176px, 208px"
              preload
              className="h-full w-full object-contain"
            />
          </div>

          <span className="inline-block rounded-full bg-brand-gold px-3.5 py-1 text-xs font-bold text-brand-ink">
            404 — Halaman Tidak Ditemukan
          </span>

          <h1 className="mt-4 font-heading text-2xl font-semibold text-brand-ink sm:text-3xl">
            Ups, Halaman yang Dicari Tidak Ada
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-brand-ink-muted sm:text-base">
            Mungkin tautannya sudah berubah atau koleksi ular yang Anda cari
            sudah berpindah. Yuk kembali ke katalog utama BoBPythons.id!
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3 text-sm font-bold text-brand-ink shadow-sm transition hover:bg-brand-orange/90 sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Katalog</span>
            </Link>

            <a
              href={getGeneralWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-brand-ink/20 bg-brand-bg px-5 py-3 text-sm font-bold text-brand-ink transition hover:bg-brand-peach/30 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 text-brand-orange" />
              <span>Chat WhatsApp Admin</span>
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
