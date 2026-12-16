import Image from "next/image";
import { ArrowDown, CheckCircle2, ShieldCheck } from "lucide-react";

interface HeroProps {
  availableCount: number;
}

export function Hero({ availableCount }: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-brand-ink/10 bg-brand-surface">
      {/* Aksen dekoratif lembut 2D */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-peach/30 blur-2xl sm:h-72 sm:w-72"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full bg-brand-gold/25 blur-2xl"
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:py-16">
        {/* Teks Hero */}
        <div className="order-2 text-center lg:order-1 lg:col-span-7 lg:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-ink/10 bg-brand-gold/55 px-3.5 py-1 text-xs font-bold text-brand-ink">
            <span>Breeder Rumahan Ball Python Indonesia</span>
            {availableCount > 0 && (
              <span className="rounded-full bg-brand-bg px-2 py-0.5 text-[11px] font-bold text-status-available-text">
                {availableCount} Tersedia
              </span>
            )}
          </span>

          <h1 className="mt-4 font-heading text-3xl font-semibold leading-tight text-brand-ink sm:text-4xl lg:text-5xl">
            Koleksi Ball Python Pilihan{" "}
            <span className="text-brand-orange">BoBPythons.id</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-brand-ink-muted sm:text-base lg:mx-0">
            Setiap ular dirawat secara personal dengan catatan makan yang jelas,
            silsilah genetik yang jujur dan transparan, serta siap dikirim
            dengan pengemasan aman dan garansi D.O.A.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
            <a
              href="#katalog"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-orange/90 sm:w-auto sm:text-base"
            >
              <span>Lihat Koleksi Tersedia</span>
              <ArrowDown className="h-4 w-4" />
            </a>

            <a
              href="#pengiriman"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-brand-ink/20 bg-brand-bg px-5 py-3 text-sm font-bold text-brand-ink transition hover:bg-brand-peach/25 sm:w-auto"
            >
              <ShieldCheck className="h-4 w-4 text-brand-orange" />
              <span>Info Pengiriman &amp; Garansi</span>
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-brand-ink-muted lg:justify-start">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-status-available-text" />
              Genetik Visual &amp; Het Transparan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-status-available-text" />
              Catatan Pakan Terpantau
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-status-available-text" />
              Ramah Pemula &amp; Kolektor
            </span>
          </div>
        </div>

        {/* Visual Maskot Dreamsicle */}
        <div className="order-1 flex justify-center lg:order-2 lg:col-span-5">
          <div className="relative h-72 w-72 sm:h-[350px] sm:w-[350px] lg:h-[430px] lg:w-[430px]">
            <Image
              src="/images/mascot-hero.avif"
              alt="Maskot Dreamsicle BoBPythons.id"
              width={860}
              height={860}
              sizes="(max-width: 640px) 288px, (max-width: 1024px) 350px, 430px"
              priority
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
