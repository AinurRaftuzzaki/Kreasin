"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { ProductSvgMockup } from "@/components/product/ProductSvgMockup";
import { formatRupiah } from "@/lib/format";
import {
  getCartSubtotal,
  getCartTotalQuantity,
  useCartStore,
} from "@/stores/cart-store";
import { syncCartItemMutation, syncClearCart } from "../sync";

export function CartView() {
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  if (!hasHydrated) {
    return (
      <div className="space-y-4">
        <div className="h-32 animate-pulse rounded-2xl bg-zinc-200" />
        <div className="h-32 animate-pulse rounded-2xl bg-zinc-200" />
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
          Keranjangmu masih kosong
        </h2>
        <p className="mt-1 max-w-sm text-sm text-zinc-500">
          Pilih produk dari katalog dan kustomisasi desainmu sebelum checkout.
        </p>
        <Link
          href="/katalog"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Jelajahi Katalog
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const totalQty = getCartTotalQuantity(items);
  const subtotal = getCartSubtotal(items);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {items.map((item) => (
          <article
            key={item.key}
            className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center"
          >
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
              {item.designPreviewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.designPreviewUrl}
                  alt={item.designTitle ?? item.productName}
                  className="h-full w-full object-contain p-1"
                />
              ) : (
                <ProductSvgMockup
                  categorySlug={item.categorySlug}
                  colorHex={item.colorHex}
                  className="h-20 w-20"
                />
              )}
            </div>

            <div className="flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/produk/${item.productSlug}`}
                  className="text-base font-semibold text-zinc-900 hover:underline"
                >
                  {item.productName}
                </Link>
                {item.designTitle ? (
                  <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-white">
                    Desain: {item.designTitle}
                  </span>
                ) : null}
              </div>

              <p className="text-sm text-zinc-500">
                {item.colorName} · Ukuran {item.size} ·{" "}
                <span className="font-mono text-xs">{item.sku}</span>
              </p>

              <p className="text-sm font-semibold text-zinc-900">
                {formatRupiah(item.unitPrice)}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
              <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-50">
                <button
                  type="button"
                  aria-label={`Kurangi jumlah ${item.productName}`}
                  onClick={() => {
                    const nextQty = item.quantity - 1;
                    updateQuantity(item.key, nextQty);
                    void syncCartItemMutation(
                      item.variantId,
                      item.designId,
                      Math.max(0, nextQty)
                    );
                  }}
                  className="p-2 text-zinc-700 hover:bg-zinc-100"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="w-8 text-center text-sm font-semibold text-zinc-900">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  aria-label={`Tambah jumlah ${item.productName}`}
                  disabled={item.quantity >= item.maxStock}
                  onClick={() => {
                    const nextQty = Math.min(item.maxStock, item.quantity + 1);
                    updateQuantity(item.key, nextQty);
                    void syncCartItemMutation(
                      item.variantId,
                      item.designId,
                      nextQty
                    );
                  }}
                  className="p-2 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-zinc-900">
                  {formatRupiah(item.unitPrice * item.quantity)}
                </span>
                <button
                  type="button"
                  aria-label={`Hapus ${item.productName}`}
                  onClick={() => {
                    removeItem(item.key);
                    void syncCartItemMutation(item.variantId, item.designId, 0);
                  }}
                  className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              clearCart();
              void syncClearCart();
            }}
            className="text-xs font-medium text-zinc-500 underline underline-offset-4 hover:text-red-600"
          >
            Kosongkan Keranjang
          </button>
        </div>
      </div>

      {/* Ringkasan Belanja */}
      <aside className="h-fit rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-bold text-zinc-900">Ringkasan Belanja</h2>

        <dl className="mt-4 space-y-3 border-b border-zinc-200 pb-4 text-sm">
          <div className="flex justify-between text-zinc-600">
            <dt>Total Barang</dt>
            <dd className="font-medium text-zinc-900">{totalQty} pcs</dd>
          </div>
          <div className="flex justify-between text-zinc-600">
            <dt>Subtotal Produk</dt>
            <dd className="font-semibold text-zinc-900">
              {formatRupiah(subtotal)}
            </dd>
          </div>
        </dl>

        <p className="mt-3 text-xs text-zinc-500">
          Ongkos kirim dan kode voucher dihitung pada halaman checkout.
        </p>

        <Link
          href="/checkout"
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Lanjut ke Checkout
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </aside>
    </div>
  );
}
