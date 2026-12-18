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
  alternates: {
    canonical: "/",
  },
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
    icon: [
      { url: "/images/favicon.avif", type: "image/avif" },
      { url: "/apple-icon.png", type: "image/png" },
    ],
    shortcut: "/apple-icon.png",
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "BoBPythons.id — Katalog Ball Python Pilihan",
    description:
      "Koleksi Ball Python pilihan dari BoBPythons.id dengan informasi genetik transparan, catatan makan terpantau, dan pengiriman bergaransi D.O.A.",
    url: "/",
    siteName: "BoBPythons.id",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "BoBPythons.id — Katalog Ball Python Pilihan Indonesia",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BoBPythons.id — Katalog Ball Python Pilihan",
    description:
      "Koleksi Ball Python pilihan dari BoBPythons.id dengan genetik transparan, catatan pakan jelas, dan garansi D.O.A 100%.",
    images: ["/og-image.png"],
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
