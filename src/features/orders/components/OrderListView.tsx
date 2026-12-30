"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { OrderStatus } from "@/types";
import type { OrderWithItems } from "../queries";
import { ORDER_STATUS_META } from "../status";

interface OrderListViewProps {
  orders: OrderWithItems[];
}

const FILTER_TABS: { key: "all" | OrderStatus; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "processing", label: "Diproses" },
  { key: "shipped", label: "Dikirim" },
  { key: "completed", label: "Selesai" },
  { key: "payment_failed", label: "Pembayaran Gagal" },
];

export function OrderListView({ orders }: OrderListViewProps) {
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");

  const filtered = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
          <Package className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-zinc-900">
          Belum ada riwayat pesanan
        </h2>
        <p className="mt-1 max-w-sm text-sm text-zinc-500">
          Pesanan yang sudah kamu buat melalui checkout akan muncul di sini.
        </p>
        <Link
          href="/katalog"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Mulai Belanja
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Filter status pesanan"
        className="flex flex-wrap gap-2"
      >
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={statusFilter === tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              statusFilter === tab.key
                ? "bg-zinc-900 text-white"
                : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">
          Tidak ada pesanan dengan status ini.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const dateStr = new Date(order.created_at).toLocaleDateString(
              "id-ID",
              { day: "numeric", month: "short", year: "numeric" }
            );
            const totalItems = order.order_items.reduce(
              (sum, i) => sum + i.quantity,
              0
            );

            return (
              <article
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-zinc-900">
                      {order.order_number}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    {dateStr} · {totalItems} produk · {order.courier_code}{" "}
                    {order.courier_service}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-zinc-500">Total</p>
                    <p className="text-base font-bold text-zinc-900">
                      {formatRupiah(order.total_amount)}
                    </p>
                  </div>
                  <Link
                    href={`/pesanan/${order.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-900 hover:text-white"
                  >
                    Detail
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
