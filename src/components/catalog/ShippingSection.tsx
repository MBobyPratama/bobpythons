import Image from "next/image";
import { Box, ShieldCheck, Truck } from "lucide-react";

const SHIPPING_POINTS = [
  {
    icon: Truck,
    title: "Jangkauan Pengiriman Luas",
    description:
      "Melayani pengiriman ke seluruh Pulau Jawa serta kota-kota lain yang terjangkau kargo hewan atau ekspedisi khusus terpercaya.",
  },
  {
    icon: Box,
    title: "Packing Aman & Berventilasi",
    description:
      "Setiap ular dikemas rapi menggunakan deli cup atau boks berventilasi sesuai ukuran ular agar tetap aman dan nyaman di perjalanan.",
  },
  {
    icon: ShieldCheck,
    title: "Garansi D.O.A 100%",
    description:
      "Garansi Death on Arrival 100% dengan syarat video unboxing tanpa jeda/potongan mulai dari paket masih tersegel hingga dibuka.",
  },
];

export function ShippingSection() {
  return (
    <section
      id="pengiriman"
      className="scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-6xl rounded-3xl border border-brand-ink/15 bg-brand-surface p-6 shadow-sm sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Ilustrasi Maskot Pengiriman */}
          <div className="flex justify-center lg:col-span-4">
            <div className="relative h-64 w-64 sm:h-[300px] sm:w-[300px] lg:h-[340px] lg:w-[340px]">
              <Image
                src="/images/mascot-shipping.avif"
                alt="Ilustrasi Pengiriman Aman & Garansi D.O.A BoBPythons.id"
                width={680}
                height={680}
                sizes="(max-width: 640px) 256px, (max-width: 1024px) 300px, 340px"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          {/* Penjelasan Pengiriman & Garansi */}
          <div className="lg:col-span-8">
            <span className="inline-block rounded-full bg-brand-peach/60 px-3 py-1 text-xs font-bold text-brand-ink">
              Pengiriman &amp; Perlindungan Pembeli
            </span>
            <h2 className="mt-3 font-heading text-2xl font-semibold text-brand-ink sm:text-3xl">
              Pengiriman Aman &amp; Garansi D.O.A 100%
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-ink-muted sm:text-base">
              Keselamatan Ball Python hingga tiba di tangan Anda adalah prioritas
              utama kami. Konsultasikan opsi pengiriman terbaik langsung lewat
              WhatsApp.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {SHIPPING_POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <div
                    key={point.title}
                    className="rounded-2xl border border-brand-ink/10 bg-brand-bg p-4"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gold/45 text-brand-ink">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-3 font-heading text-base font-semibold text-brand-ink">
                      {point.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-brand-ink-muted sm:text-sm">
                      {point.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
