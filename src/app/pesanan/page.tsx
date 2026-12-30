import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAuth } from "@/features/auth/server";
import { OrderListView } from "@/features/orders/components/OrderListView";
import { getUserOrders } from "@/features/orders/queries";

export const metadata: Metadata = {
  title: "Riwayat Pesanan",
  description: "Pantau status pesanan produk kustom kamu di Kreasin.",
};

async function OrdersContent() {
  const session = await requireAuth("/pesanan");
  const orders = await getUserOrders(session.userId);
  return <OrderListView orders={orders} />;
}

export default function PesananPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          Riwayat Pesanan
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Lacak status pemrosesan, pengiriman, dan detail setiap pesananmu.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-24 animate-pulse rounded-2xl bg-zinc-200" />
            <div className="h-24 animate-pulse rounded-2xl bg-zinc-200" />
          </div>
        }
      >
        <OrdersContent />
      </Suspense>
    </main>
  );
}
