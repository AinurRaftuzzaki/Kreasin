import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  description: "Panel administrasi produk, varian, dan pesanan Kreasin.",
};

async function AdminContent() {
  const session = await requireAdmin();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
          Area Admin Terlindungi
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-900">
          Dashboard Admin Kreasin
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Masuk sebagai{" "}
          <span className="font-medium text-zinc-900">
            {session.profile.full_name || session.email}
          </span>{" "}
          (peran: {session.profile.role}). Fitur manajemen produk, pesanan, dan
          grafik akan dibangun pada Fase 14.
        </p>
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
          <div className="h-40 animate-pulse rounded-2xl bg-zinc-200" />
        </main>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
