import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-fredoka",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://bobpythons.id",
  ),
  title: {
    default: "BoBPythons.id — Katalog Ball Python Pilihan",
    template: "%s | BoBPythons.id",
  },
  description:
    "Breeder rumahan Ball Python asal Indonesia yang berfokus pada pengembangan proyek genetik pilihan dengan informasi silsilah jujur, catatan pakan jelas, dan pengiriman bergaransi aman.",
  keywords: [
    "BoBPythons.id",
    "Ball Python",
    "katalog Ball Python",
    "breeder Ball Python Indonesia",
    "Banana Enchi",
    "Pastel Clown",
    "Ball Python Clown",
  ],
  icons: {
    icon: "/images/favicon.avif",
    shortcut: "/images/favicon.avif",
    apple: "/images/favicon.avif",
  },
  openGraph: {
    title: "BoBPythons.id — Katalog Ball Python Pilihan",
    description:
      "Koleksi Ball Python pilihan dari BoBPythons.id dengan informasi genetik transparan, catatan makan terpantau, dan pengiriman bergaransi D.O.A.",
    siteName: "BoBPythons.id",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/images/mascot-hero.avif",
        width: 1024,
        height: 1024,
        alt: "Maskot Dreamsicle BoBPythons.id",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${fredoka.variable} ${nunito.variable}`}>
      <body className="min-h-screen bg-brand-bg font-sans text-brand-ink antialiased">
        {children}
      </body>
    </html>
  );
}
