import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Login Admin",
  description: "Halaman masuk khusus admin katalog BoBPythons.id.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function LoginPage() {
  const hasSupabaseEnv =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (hasSupabaseEnv) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/admin");
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-brand-surface px-4 py-10">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-brand-ink/15 bg-brand-bg p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <Link
              href="/"
              aria-label="Kembali ke beranda BoBPythons.id"
              className="mb-4 block w-44 transition hover:opacity-90"
            >
              <Image
                src="/images/logo-header.avif"
                alt="Logo BoBPythons.id"
                width={320}
                height={180}
                sizes="176px"
                preload
                className="h-auto w-full object-contain"
              />
            </Link>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-peach/45 px-3 py-1 text-xs font-bold text-brand-ink">
              <ShieldCheck className="h-3.5 w-3.5" />
              Area Khusus Pemilik
            </span>

            <h1 className="mt-3 font-heading text-2xl font-semibold text-brand-ink">
              Masuk ke Dashboard Admin
            </h1>
            <p className="mt-1.5 text-sm text-brand-ink-muted">
              Kelola koleksi Ball Python, foto galeri, status ketersediaan, dan
              pengaturan harga katalog BoBPythons.id.
            </p>
          </div>

          {!hasSupabaseEnv && (
            <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
              <strong>Catatan Konfigurasi:</strong> Variabel{" "}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
              belum diatur di <code className="font-mono">.env.local</code>.
            </div>
          )}

          <LoginForm />
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink-muted transition hover:text-brand-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Katalog Publik</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
