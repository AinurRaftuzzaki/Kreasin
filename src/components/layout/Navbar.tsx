import Link from "next/link";
import { LogOut, ShieldCheck, User } from "lucide-react";
import { logoutAction } from "@/features/auth/actions";
import { getCurrentSession } from "@/features/auth/server";
import { CartNavButton } from "@/features/cart/components/CartNavButton";
import { CartSyncProvider } from "@/features/cart/components/CartSyncProvider";

export async function Navbar() {
  const session = await getCurrentSession();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-zinc-900"
          >
            Kreasin
          </Link>
          <Link
            href="/katalog"
            className="text-sm font-medium text-zinc-600 transition hover:text-zinc-900"
          >
            Katalog
          </Link>
          {session ? (
            <>
              <Link
                href="/desain-saya"
                className="text-sm font-medium text-zinc-600 transition hover:text-zinc-900"
              >
                Desain Saya
              </Link>
              <Link
                href="/pesanan"
                className="text-sm font-medium text-zinc-600 transition hover:text-zinc-900"
              >
                Pesanan
              </Link>
            </>
          ) : null}
        </div>

        <nav aria-label="Navigasi utama" className="flex items-center gap-4">
          <CartSyncProvider isAuthenticated={Boolean(session)} />
          <CartNavButton />
          {session ? (
            <>
              {session.profile.role === "admin" ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 transition hover:bg-amber-200"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Admin
                </Link>
              ) : null}

              <span className="hidden items-center gap-1.5 text-sm text-zinc-700 sm:inline-flex">
                <User className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                {session.profile.full_name || session.email}
              </span>

              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Keluar
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-zinc-800"
              >
                Daftar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
