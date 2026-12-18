"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Loader2, LogOut } from "lucide-react";
import { logoutAction } from "@/app/admin/actions";

interface AdminHeaderProps {
  userEmail: string | null;
}

export function AdminHeader({ userEmail }: AdminHeaderProps) {
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      await logoutAction();
    });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-brand-ink/15 bg-brand-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/admin"
            className="block w-28 shrink-0 sm:w-32"
            aria-label="Dashboard Admin BoBPythons.id"
          >
            <Image
              src="/images/logo-header.avif"
              alt="Logo BoBPythons.id"
              width={320}
              height={180}
              sizes="(max-width: 640px) 112px, 128px"
              preload
              className="h-auto w-full object-contain"
            />
          </Link>
          <div className="hidden min-w-0 border-l border-brand-ink/15 pl-3 sm:block">
            <span className="inline-block rounded-full bg-brand-gold px-2.5 py-0.5 text-[11px] font-bold text-brand-ink">
              Admin Panel
            </span>
            {userEmail && (
              <p className="mt-0.5 truncate text-xs text-brand-ink-muted">
                {userEmail}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-ink/20 bg-brand-bg px-3 py-2 text-xs font-bold text-brand-ink transition hover:bg-brand-surface sm:px-4 sm:text-sm"
          >
            <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Lihat Website Publik</span>
            <span className="sm:hidden">Web Publik</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-ink/15 bg-brand-surface px-3 py-2 text-xs font-bold text-brand-ink transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-sm"
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin sm:h-4 sm:w-4" />
            ) : (
              <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            )}
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
