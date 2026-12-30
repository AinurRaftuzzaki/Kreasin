import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminDashboardView } from "@/features/admin/components/AdminDashboardView";
import { getAdminDashboardData } from "@/features/admin/queries";
import { requireAdmin } from "@/features/auth/server";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  description: "Panel administrasi produk, varian, dan pesanan Kreasin.",
};

async function AdminContent() {
  await requireAdmin();
  const data = await getAdminDashboardData();

  return (
    <AdminDashboardView
      initialProducts={data.products}
      categories={data.categories}
      initialOrders={data.orders}
      stats={data.stats}
      isDemoData={data.isDemoData}
    />
  );
}

export default function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          Dashboard Admin
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Pantau pendapatan, kelola produk &amp; varian, proses pesanan, dan
          unduh desain kustom pelanggan.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-3xl bg-zinc-200" />
        }
      >
        <AdminContent />
      </Suspense>
    </main>
  );
}
