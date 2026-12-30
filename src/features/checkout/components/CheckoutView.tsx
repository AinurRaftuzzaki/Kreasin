"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  CheckCircle2,
  Info,
  Loader2,
  ShoppingBag,
  Tag,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { ProductSvgMockup } from "@/components/product/ProductSvgMockup";
import type { CreateOrderResponse } from "@/features/orders/schemas";
import { formatRupiah } from "@/lib/format";
import { getCartSubtotal, useCartStore } from "@/stores/cart-store";
import { calculateOrderSummary } from "../pricing";
import { checkoutAddressSchema, type CheckoutAddressInput } from "../schemas";
import { findCourierById, SIMULATED_COURIERS } from "../shipping";
import { SimulatedPaymentModal } from "./SimulatedPaymentModal";

interface AppliedVoucher {
  id: string;
  code: string;
  discountAmount: number;
}

export function CheckoutView() {
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);

  const [voucherCodeInput, setVoucherCodeInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<AppliedVoucher | null>(
    null
  );
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [isCheckingVoucher, setIsCheckingVoucher] = useState(false);
  const [pendingAddress, setPendingAddress] =
    useState<CheckoutAddressInput | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<CreateOrderResponse | null>(
    null
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutAddressInput>({
    resolver: zodResolver(checkoutAddressSchema),
    defaultValues: {
      shippingName: "",
      shippingPhone: "",
      shippingAddress: "",
      shippingCity: "",
      shippingPostalCode: "",
      courierId: SIMULATED_COURIERS[0]?.id ?? "jne-reg",
    },
  });

  const selectedCourierId = useWatch({ control, name: "courierId" });
  const selectedCourier =
    findCourierById(selectedCourierId) ?? SIMULATED_COURIERS[0]!;

  if (!hasHydrated) {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="h-96 animate-pulse rounded-2xl bg-zinc-200 lg:col-span-7" />
        <div className="h-80 animate-pulse rounded-2xl bg-zinc-200 lg:col-span-5" />
      </div>
    );
  }

  if (orderResult && orderResult.paymentStatus === "paid") {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-zinc-900">
          Pembayaran Simulasi Berhasil
        </h2>
        <p className="mt-2 text-sm text-zinc-600">
          Pesanan{" "}
          <span className="font-mono font-semibold text-zinc-900">
            {orderResult.orderNumber}
          </span>{" "}
          sedang diproses. Total terverifikasi server:{" "}
          <strong className="text-zinc-900">
            {formatRupiah(orderResult.totalAmount)}
          </strong>
          .
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/pesanan"
            className="rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
          >
            Lihat Riwayat Pesanan
          </Link>
          <Link
            href="/katalog"
            className="rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
          >
            Lanjut Belanja
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-zinc-900">
          Keranjang kosong
        </h2>
        <p className="mt-1 max-w-sm text-sm text-zinc-500">
          Tambahkan produk ke keranjang sebelum melanjutkan ke checkout.
        </p>
        <Link
          href="/katalog"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Jelajahi Katalog
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const subtotal = getCartSubtotal(items);
  const summary = calculateOrderSummary({
    subtotal,
    shippingCost: selectedCourier.cost,
    discountAmount: appliedVoucher?.discountAmount ?? 0,
  });

  const handleApplyVoucher = async (codeOverride?: string) => {
    const code = (codeOverride ?? voucherCodeInput).trim().toUpperCase();
    if (!code) {
      setVoucherError("Masukkan kode voucher terlebih dahulu.");
      return;
    }

    setVoucherError(null);
    setIsCheckingVoucher(true);

    try {
      const res = await fetch("/api/vouchers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });

      const data = (await res.json()) as {
        valid?: boolean;
        error?: string;
        voucher?: { id: string; code: string; discountAmount: number };
      };

      if (!res.ok || !data.valid || !data.voucher) {
        setAppliedVoucher(null);
        setVoucherError(data.error ?? "Voucher tidak valid.");
        return;
      }

      setAppliedVoucher(data.voucher);
      setVoucherCodeInput(data.voucher.code);
    } catch {
      setVoucherError("Gagal memvalidasi voucher. Silakan coba lagi.");
    } finally {
      setIsCheckingVoucher(false);
    }
  };

  const onSubmit = (data: CheckoutAddressInput) => {
    setOrderError(null);
    setOrderResult(null);
    setPendingAddress(data);
    setIsPaymentModalOpen(true);
  };

  const handleSimulatedPayment = async (outcome: "success" | "failed") => {
    if (!pendingAddress) return;
    setIsSubmittingOrder(true);
    setOrderError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...pendingAddress,
          voucherCode: appliedVoucher?.code ?? null,
          paymentOutcome: outcome,
          items: items.map((item) => ({
            variantId: item.variantId,
            designId: item.designId ?? null,
            quantity: item.quantity,
            frontRenderUrl: item.designPreviewUrl ?? null,
          })),
        }),
      });

      const data = (await res.json()) as {
        order?: CreateOrderResponse;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setOrderError(data.error ?? "Gagal memproses pesanan.");
        setIsPaymentModalOpen(false);
        return;
      }

      setOrderResult(data.order);
      setIsPaymentModalOpen(false);

      if (data.order.paymentStatus === "paid") {
        useCartStore.getState().clearCart();
      }
    } catch {
      setOrderError("Terjadi kesalahan jaringan saat memproses pesanan.");
      setIsPaymentModalOpen(false);
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid grid-cols-1 gap-8 lg:grid-cols-12"
    >
      {/* Kolom Kiri: Alamat & Kurir */}
      <div className="space-y-6 lg:col-span-7">
        <div
          role="note"
          className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>Mode Demo:</strong> Pengiriman dan pembayaran di halaman ini
            sepenuhnya simulasi untuk portofolio. Jangan masukkan data kartu
            kredit asli.
          </p>
        </div>

        {/* Alamat Pengiriman */}
        <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-bold text-zinc-900">Alamat Pengiriman</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="shippingName"
                className="block text-sm font-medium text-zinc-800"
              >
                Nama Penerima
              </label>
              <input
                id="shippingName"
                type="text"
                placeholder="Budi Santoso"
                {...register("shippingName")}
                className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
              {errors.shippingName ? (
                <p className="mt-1 text-xs text-red-600">
                  {errors.shippingName.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="shippingPhone"
                className="block text-sm font-medium text-zinc-800"
              >
                No. Handphone
              </label>
              <input
                id="shippingPhone"
                type="tel"
                placeholder="081234567890"
                {...register("shippingPhone")}
                className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
              {errors.shippingPhone ? (
                <p className="mt-1 text-xs text-red-600">
                  {errors.shippingPhone.message}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="shippingAddress"
              className="block text-sm font-medium text-zinc-800"
            >
              Alamat Lengkap
            </label>
            <textarea
              id="shippingAddress"
              rows={3}
              placeholder="Jl. Merdeka No. 12, RT 03/RW 05, Kec. Coblong"
              {...register("shippingAddress")}
              className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
            />
            {errors.shippingAddress ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.shippingAddress.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="shippingCity"
                className="block text-sm font-medium text-zinc-800"
              >
                Kota / Kabupaten
              </label>
              <input
                id="shippingCity"
                type="text"
                placeholder="Bandung"
                {...register("shippingCity")}
                className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
              {errors.shippingCity ? (
                <p className="mt-1 text-xs text-red-600">
                  {errors.shippingCity.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="shippingPostalCode"
                className="block text-sm font-medium text-zinc-800"
              >
                Kode Pos
              </label>
              <input
                id="shippingPostalCode"
                type="text"
                inputMode="numeric"
                maxLength={5}
                placeholder="40132"
                {...register("shippingPostalCode")}
                className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
              />
              {errors.shippingPostalCode ? (
                <p className="mt-1 text-xs text-red-600">
                  {errors.shippingPostalCode.message}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        {/* Pilihan Kurir Simulasi */}
        <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-zinc-700" aria-hidden="true" />
            <h2 className="text-lg font-bold text-zinc-900">
              Kurir Pengiriman (Simulasi)
            </h2>
          </div>

          <div className="space-y-2.5">
            {SIMULATED_COURIERS.map((courier) => {
              const isSelected = selectedCourier.id === courier.id;
              return (
                <label
                  key={courier.id}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition ${
                    isSelected
                      ? "border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900"
                      : "border-zinc-200 hover:border-zinc-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      value={courier.id}
                      {...register("courierId")}
                      className="h-4 w-4 accent-zinc-900"
                    />
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">
                        {courier.code} {courier.service}
                      </p>
                      <p className="text-xs text-zinc-500">
                        Estimasi {courier.eta}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-zinc-900">
                    {formatRupiah(courier.cost)}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </div>

      {/* Kolom Kanan: Voucher & Ringkasan Biaya */}
      <aside className="space-y-6 lg:col-span-5">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-zinc-900">Ringkasan Pesanan</h2>

          {/* Daftar Item Singkat */}
          <ul className="mt-4 divide-y divide-zinc-100 border-b border-zinc-200 pb-4">
            {items.map((item) => (
              <li key={item.key} className="flex items-center gap-3 py-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                  {item.designPreviewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.designPreviewUrl}
                      alt={item.productName}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <ProductSvgMockup
                      categorySlug={item.categorySlug}
                      colorHex={item.colorHex}
                      className="h-10 w-10"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900">
                    {item.productName}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {item.colorName} · {item.size} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold text-zinc-900">
                  {formatRupiah(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          {/* Kode Voucher */}
          <div className="mt-4 space-y-2.5 border-b border-zinc-200 pb-4">
            <label
              htmlFor="voucher-code"
              className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800"
            >
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              Kode Voucher
            </label>
            <div className="flex gap-2">
              <input
                id="voucher-code"
                type="text"
                value={voucherCodeInput}
                onChange={(e) =>
                  setVoucherCodeInput(e.target.value.toUpperCase())
                }
                placeholder="Contoh: KREASIN10"
                className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm uppercase focus:border-zinc-900 focus:outline-none"
              />
              <button
                type="button"
                disabled={isCheckingVoucher}
                onClick={() => handleApplyVoucher()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 disabled:opacity-50"
              >
                {isCheckingVoucher ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : null}
                Terapkan
              </button>
            </div>

            {voucherError ? (
              <p role="alert" className="text-xs text-red-600">
                {voucherError}
              </p>
            ) : null}

            {appliedVoucher ? (
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                <span>
                  Voucher <strong>{appliedVoucher.code}</strong> aktif (-
                  {formatRupiah(appliedVoucher.discountAmount)})
                </span>
                <button
                  type="button"
                  aria-label="Hapus voucher"
                  onClick={() => {
                    setAppliedVoucher(null);
                    setVoucherCodeInput("");
                  }}
                  className="rounded p-0.5 hover:bg-emerald-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-zinc-500">
                Coba kode: <code>KREASIN10</code>, <code>HEMAT25K</code>,{" "}
                <code>WELCOME15</code>
              </p>
            )}
          </div>

          {/* Rincian Biaya */}
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-zinc-600">
              <dt>Subtotal Produk</dt>
              <dd className="font-medium text-zinc-900">
                {formatRupiah(summary.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between text-zinc-600">
              <dt>
                Ongkos Kirim ({selectedCourier.code} {selectedCourier.service})
              </dt>
              <dd className="font-medium text-zinc-900">
                {formatRupiah(summary.shippingCost)}
              </dd>
            </div>
            {summary.discountAmount > 0 ? (
              <div className="flex justify-between text-emerald-700">
                <dt>Diskon Voucher</dt>
                <dd className="font-medium">
                  -{formatRupiah(summary.discountAmount)}
                </dd>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-bold text-zinc-900">
              <dt>Total Pembayaran</dt>
              <dd>{formatRupiah(summary.totalAmount)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            Lanjut ke Pembayaran Simulasi
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          {orderError ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {orderError}
            </div>
          ) : null}

          {orderResult && orderResult.paymentStatus === "failed" ? (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  Pembayaran Simulasi Gagal ({orderResult.orderNumber})
                </p>
                <p className="mt-0.5">
                  Stok belum dikurangi dan keranjangmu tetap aman. Klik tombol
                  di atas untuk mencoba simulasi pembayaran kembali.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </aside>

      <SimulatedPaymentModal
        open={isPaymentModalOpen}
        totalAmount={summary.totalAmount}
        isSubmitting={isSubmittingOrder}
        onClose={() => setIsPaymentModalOpen(false)}
        onSelectOutcome={handleSimulatedPayment}
      />
    </form>
  );
}
