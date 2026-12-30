"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  Package,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { OrderWithItems } from "../queries";
import {
  canCustomerConfirmReceived,
  ORDER_STATUS_META,
  ORDER_TIMELINE_STEPS,
} from "../status";

interface OrderDetailViewProps {
  initialOrder: OrderWithItems;
}

export function OrderDetailView({ initialOrder }: OrderDetailViewProps) {
  const [order, setOrder] = useState<OrderWithItems>(initialOrder);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const meta = ORDER_STATUS_META[order.status];
  const canConfirm = canCustomerConfirmReceived(order.status);

  const handleConfirmReceived = async () => {
    setError(null);
    setIsUpdating(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(order.id)}/complete`,
        { method: "POST" }
      );
      const data = (await res.json()) as {
        order?: { status: OrderWithItems["status"] };
        error?: string;
      };
      if (!res.ok || !data.order) {
        setError(data.error ?? "Gagal memperbarui status pesanan.");
        return;
      }
      setOrder((prev) => ({ ...prev, status: data.order!.status }));
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/pesanan"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Riwayat
          </Link>
          <div>
            <h1 className="font-mono text-xl font-bold text-zinc-900 sm:text-2xl">
              {order.order_number}
            </h1>
            <p className="text-xs text-zinc-500">
              Dibuat pada{" "}
              {new Date(order.created_at).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3.5 py-1 text-xs font-semibold ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
      </div>

      {/* Timeline Status */}
      {meta.stepIndex >= 0 ? (
        <section
          aria-label="Alur status pesanan"
          className="rounded-2xl border border-zinc-200 bg-white p-6"
        >
          <div className="grid grid-cols-3 gap-4">
            {ORDER_TIMELINE_STEPS.map((step, idx) => {
              const stepNum = idx + 1;
              const isReached = meta.stepIndex >= stepNum;
              return (
                <div
                  key={step.key}
                  className="flex flex-col items-center text-center"
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-bold ${
                      isReached
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-300 bg-zinc-50 text-zinc-400"
                    }`}
                  >
                    {isReached ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      stepNum
                    )}
                  </div>
                  <span
                    className={`mt-2 text-xs font-semibold ${
                      isReached ? "text-zinc-900" : "text-zinc-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          {canConfirm ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
              <p className="text-xs text-zinc-600">
                Paket sudah sampai? Konfirmasi penerimaan pesananmu.
              </p>
              <button
                type="button"
                disabled={isUpdating}
                onClick={handleConfirmReceived}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {isUpdating ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                )}
                Pesanan Diterima
              </button>
            </div>
          ) : null}

          {error ? (
            <p role="alert" className="mt-3 text-xs text-red-600">
              {error}
            </p>
          ) : null}
        </section>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Daftar Produk */}
        <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-2">
          <h2 className="text-base font-bold text-zinc-900">Item Pesanan</h2>
          <ul className="divide-y divide-zinc-100">
            {order.order_items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                  {item.front_render_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.front_render_url}
                      alt={item.product_name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Package
                      className="h-6 w-6 text-zinc-400"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-zinc-900">
                    {item.product_name}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {item.variant_label} · {item.quantity} ×{" "}
                    {formatRupiah(item.unit_price)}
                  </p>
                </div>
                <span className="text-sm font-bold text-zinc-900">
                  {formatRupiah(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Pengiriman & Rincian Biaya */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-zinc-700" aria-hidden="true" />
              <h2 className="text-base font-bold text-zinc-900">Pengiriman</h2>
            </div>
            <div className="mt-3 space-y-1 text-sm text-zinc-600">
              <p className="font-semibold text-zinc-900">
                {order.shipping_name}
              </p>
              <p>{order.shipping_phone}</p>
              <p>{order.shipping_address}</p>
              <p>
                {order.shipping_city}, {order.shipping_postal_code}
              </p>
              <p className="pt-2 text-xs font-medium text-zinc-800">
                Kurir: {order.courier_code} {order.courier_service}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <h2 className="text-base font-bold text-zinc-900">
              Rincian Pembayaran
            </h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-zinc-600">
                <dt>Subtotal</dt>
                <dd className="font-medium text-zinc-900">
                  {formatRupiah(order.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-zinc-600">
                <dt>Ongkos Kirim</dt>
                <dd className="font-medium text-zinc-900">
                  {formatRupiah(order.shipping_cost)}
                </dd>
              </div>
              {order.discount_amount > 0 ? (
                <div className="flex justify-between text-emerald-700">
                  <dt>
                    Diskon {order.voucher_code ? `(${order.voucher_code})` : ""}
                  </dt>
                  <dd className="font-medium">
                    -{formatRupiah(order.discount_amount)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-bold text-zinc-900">
                <dt>Total</dt>
                <dd>{formatRupiah(order.total_amount)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
