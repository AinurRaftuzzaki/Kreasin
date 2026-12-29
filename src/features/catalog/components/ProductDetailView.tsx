"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Minus,
  Paintbrush,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { ProductSvgMockup } from "@/components/product/ProductSvgMockup";
import { syncCartItemMutation } from "@/features/cart/sync";
import { formatRupiah } from "@/lib/format";
import { useCartStore } from "@/stores/cart-store";
import type { ProductVariantRow } from "@/types";
import type { CatalogProduct } from "../types";

interface ProductDetailViewProps {
  product: CatalogProduct;
  isDemoData: boolean;
}

export function ProductDetailView({
  product,
  isDemoData,
}: ProductDetailViewProps) {
  const initialVariant =
    product.variants.find((v) => v.stock > 0) ?? product.variants[0];

  const [selectedColor, setSelectedColor] = useState<string>(
    initialVariant?.color_name ?? ""
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    initialVariant?.size ?? ""
  );
  const [activeSide, setActiveSide] = useState<"front" | "back">("front");
  const [quantity, setQuantity] = useState(1);
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  const selectedVariant: ProductVariantRow | undefined = useMemo(() => {
    return (
      product.variants.find(
        (v) => v.color_name === selectedColor && v.size === selectedSize
      ) ??
      product.variants.find((v) => v.color_name === selectedColor) ??
      product.variants[0]
    );
  }, [product.variants, selectedColor, selectedSize]);

  const availableSizesForColor = useMemo(() => {
    const map = new Map<string, ProductVariantRow>();
    for (const v of product.variants) {
      if (v.color_name === selectedColor) {
        map.set(v.size, v);
      }
    }
    return map;
  }, [product.variants, selectedColor]);

  const handleSelectColor = (colorName: string) => {
    setSelectedColor(colorName);
    setAddedNotice(null);
    const matchingSameSize = product.variants.find(
      (v) => v.color_name === colorName && v.size === selectedSize
    );
    if (!matchingSameSize) {
      const firstForColor =
        product.variants.find(
          (v) => v.color_name === colorName && v.stock > 0
        ) ?? product.variants.find((v) => v.color_name === colorName);
      if (firstForColor) {
        setSelectedSize(firstForColor.size);
      }
    }
    setQuantity(1);
  };

  const handleSelectSize = (size: string) => {
    setSelectedSize(size);
    setAddedNotice(null);
    setQuantity(1);
  };

  const unitPrice =
    product.base_price + (selectedVariant?.price_adjustment ?? 0);
  const stock = selectedVariant?.stock ?? 0;
  const isOutOfStock = stock <= 0;

  const handleQuickAddToCart = () => {
    if (!selectedVariant || isOutOfStock) return;
    const added = useCartStore.getState().addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      categorySlug: product.category.slug,
      variantId: selectedVariant.id,
      sku: selectedVariant.sku,
      colorName: selectedVariant.color_name,
      colorHex: selectedVariant.color_hex,
      size: selectedVariant.size,
      unitPrice,
      maxStock: selectedVariant.stock,
      quantity,
    });
    if (added) {
      void syncCartItemMutation(
        added.variantId,
        added.designId,
        added.quantity
      );
      setAddedNotice(
        `${quantity}x ${product.name} (${selectedVariant.color_name}, ${selectedVariant.size}) ditambahkan ke keranjang.`
      );
    }
  };

  return (
    <div className="space-y-8">
      {isDemoData ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          Menampilkan data produk demo. Hubungkan proyek Supabase di{" "}
          <code className="font-mono font-semibold">.env.local</code> untuk data
          produksi.
        </div>
      ) : null}

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/katalog" className="hover:text-zinc-900">
              Katalog
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/katalog?category=${product.category.slug}`}
              className="hover:text-zinc-900"
            >
              {product.category.name}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-zinc-900">{product.name}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Galeri Mockup */}
        <div className="space-y-4">
          <div className="relative flex aspect-square items-center justify-center rounded-3xl border border-zinc-200 bg-zinc-100/80 p-8">
            <ProductSvgMockup
              categorySlug={product.category.slug}
              colorHex={selectedVariant?.color_hex ?? "#fafafa"}
              side={activeSide}
              className="h-72 w-72 sm:h-80 sm:w-80"
            />
            <div className="absolute top-4 right-4 inline-flex rounded-full border border-zinc-200 bg-white/90 p-1 shadow-xs backdrop-blur">
              <button
                type="button"
                onClick={() => setActiveSide("front")}
                aria-pressed={activeSide === "front"}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  activeSide === "front"
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Depan
              </button>
              <button
                type="button"
                onClick={() => setActiveSide("back")}
                aria-pressed={activeSide === "back"}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  activeSide === "back"
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                Belakang
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(["front", "back"] as const).map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => setActiveSide(side)}
                className={`flex items-center justify-center gap-3 rounded-2xl border p-3 transition ${
                  activeSide === side
                    ? "border-zinc-900 bg-white ring-1 ring-zinc-900"
                    : "border-zinc-200 bg-zinc-50 hover:bg-white"
                }`}
              >
                <ProductSvgMockup
                  categorySlug={product.category.slug}
                  colorHex={selectedVariant?.color_hex ?? "#fafafa"}
                  side={side}
                  className="h-12 w-12"
                />
                <span className="text-xs font-semibold text-zinc-800">
                  {side === "front" ? "Tampak Depan" : "Tampak Belakang"}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Informasi & Pemilih Varian */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-zinc-200/70 px-3 py-1 text-xs font-medium text-zinc-800">
              {product.category.name}
            </span>
            {product.is_customizable ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Bisa Dikustomisasi
              </span>
            ) : null}
          </div>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900">
            {product.name}
          </h1>

          <p className="mt-3 text-2xl font-bold text-zinc-900">
            {formatRupiah(unitPrice)}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-zinc-600 sm:text-base">
            {product.description}
          </p>

          {/* Pemilih Warna */}
          <div className="mt-8 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-900">
                Warna:{" "}
                <span className="font-normal text-zinc-600">
                  {selectedVariant?.color_name ?? "-"}
                </span>
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((c) => {
                const isSelected = c.name === selectedColor;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleSelectColor(c.name)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                      isSelected
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-zinc-300"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pemilih Ukuran */}
          <div className="mt-6 space-y-3">
            <span className="block text-sm font-semibold text-zinc-900">
              Ukuran:{" "}
              <span className="font-normal text-zinc-600">
                {selectedVariant?.size ?? "-"}
              </span>
            </span>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((size) => {
                const variantForSize = availableSizesForColor.get(size);
                const available = Boolean(
                  variantForSize && variantForSize.stock > 0
                );
                const isSelected = size === selectedSize;

                return (
                  <button
                    key={size}
                    type="button"
                    disabled={!variantForSize}
                    onClick={() => handleSelectSize(size)}
                    aria-pressed={isSelected}
                    className={`min-w-14 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                      !variantForSize
                        ? "cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400 line-through"
                        : isSelected
                          ? "border-zinc-900 bg-zinc-900 text-white"
                          : available
                            ? "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400"
                            : "border-zinc-200 bg-zinc-50 text-zinc-400"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status Stok & SKU */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm">
            <div>
              {isOutOfStock ? (
                <span className="font-semibold text-red-600">Stok Habis</span>
              ) : stock <= 5 ? (
                <span className="font-semibold text-amber-700">
                  Stok Menipis: {stock} pcs tersisa
                </span>
              ) : (
                <span className="font-medium text-emerald-700">
                  Stok Tersedia: {stock} pcs
                </span>
              )}
            </div>
            {selectedVariant ? (
              <span className="font-mono text-xs text-zinc-500">
                SKU: {selectedVariant.sku}
              </span>
            ) : null}
          </div>

          {/* Jumlah & Tombol Aksi */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex items-center rounded-xl border border-zinc-300 bg-white">
              <button
                type="button"
                aria-label="Kurangi jumlah"
                disabled={quantity <= 1 || isOutOfStock}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="w-10 text-center text-sm font-semibold text-zinc-900">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Tambah jumlah"
                disabled={quantity >= stock || isOutOfStock}
                onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                className="p-3 text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {product.is_customizable && selectedVariant && !isOutOfStock ? (
              <Link
                href={`/editor?product=${encodeURIComponent(product.slug)}&variant=${encodeURIComponent(selectedVariant.id)}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                <Paintbrush className="h-4 w-4" aria-hidden="true" />
                Kustomisasi Desain
              </Link>
            ) : null}

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleQuickAddToCart}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Tambah ke Keranjang
            </button>
          </div>

          {addedNotice ? (
            <div
              role="status"
              className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
            >
              <span className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                {addedNotice}
              </span>
              <Link
                href="/keranjang"
                className="font-semibold underline underline-offset-2 hover:text-emerald-950"
              >
                Lihat Keranjang
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
