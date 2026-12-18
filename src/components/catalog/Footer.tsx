import { Mail, MessageCircle } from "lucide-react";
import { InstagramIcon } from "@/components/ui/InstagramIcon";
import {
  CONTACT_EMAIL,
  getGeneralWhatsAppUrl,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  WHATSAPP_DISPLAY,
} from "@/lib/whatsapp";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-12 border-t-4 border-brand-orange bg-brand-ink text-white sm:mt-16">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-6">
              <h2 className="font-heading text-2xl font-semibold text-white">
                BoBPythons.id
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/80">
                Breeder rumahan Ball Python asal Indonesia yang berfokus pada
                pengembangan proyek genetik pilihan dengan informasi silsilah
                jujur dan ramah bagi pemula maupun kolektor.
              </p>
            </div>

            <div className="flex flex-col gap-3 md:col-span-6 md:items-end">
              <div className="flex flex-wrap gap-2.5 md:justify-end">
                <a
                  href={getGeneralWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-4 py-2 text-sm font-bold text-brand-ink transition hover:bg-brand-orange/90"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WA {WHATSAPP_DISPLAY}</span>
                </a>

                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  <InstagramIcon className="h-4 w-4" />
                  <span>{INSTAGRAM_HANDLE}</span>
                </a>

                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  <Mail className="h-4 w-4" />
                  <span>{CONTACT_EMAIL}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-white/15 pt-6 text-center text-xs text-white/65 sm:flex sm:items-center sm:justify-between sm:text-left">
            <p>© {currentYear} BoBPythons.id. Seluruh hak cipta dilindungi.</p>
            <p className="mt-1 sm:mt-0">
              Transaksi &amp; negosiasi resmi hanya melalui WhatsApp{" "}
              <span className="font-semibold text-white">
                {WHATSAPP_DISPLAY}
              </span>
              .
            </p>
          </div>
        </div>
      </footer>
  );
}
