import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAuth } from "@/features/auth/server";
import { OrderDetailView } from "@/features/orders/components/OrderDetailView";
import { getOrderDetailForUser } from "@/features/orders/queries";

export const metadata: Metadata = {
  title: "Detail Pesanan",
  description: "Detail pesanan, alamat pengiriman, dan alur status Kreasin.",
};

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

async function OrderDetailContent({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const session = await requireAuth(`/pesanan/${id}`);
  const order = await getOrderDetailForUser(id, session.userId);

  if (!order) {
    notFound();
  }

  return <OrderDetailView initialOrder={order} />;
}

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-3xl bg-zinc-200" />
        }
      >
        <OrderDetailContent params={params} />
      </Suspense>
    </main>
  );
}
