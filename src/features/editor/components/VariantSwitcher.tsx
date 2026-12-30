"use client";

import type { CatalogProduct } from "@/features/catalog/types";
import { formatRupiah } from "@/lib/format";
import { useEditorStore } from "@/stores/editor-store";

interface VariantSwitcherProps {
  product: CatalogProduct;
}

export function VariantSwitcher({ product }: VariantSwitcherProps) {
  const variantId = useEditorStore((s) => s.variantId);
  const colorName = useEditorStore((s) => s.colorName);
  const setVariant = useEditorStore((s) => s.setVariant);

  const activeVariant =
    product.variants.find((v) => v.id === variantId) ?? product.variants[0];

  const handleSelectColor = (targetColor: string) => {
    const sameSize = product.variants.find(
      (v) =>
        v.color_name === targetColor && v.size === (activeVariant?.size ?? "")
    );
    const fallback =
      product.variants.find(
        (v) => v.color_name === targetColor && v.stock > 0
      ) ?? product.variants.find((v) => v.color_name === targetColor);
    const next = sameSize ?? fallback;
    if (!next) return;

    setVariant({
      variantId: next.id,
      colorName: next.color_name,
      colorHex: next.color_hex,
    });
  };

  const handleSelectSize = (targetSize: string) => {
    const next = product.variants.find(
      (v) => v.color_name === colorName && v.size === targetSize
    );
    if (!next) return;

    setVariant({
      variantId: next.id,
      colorName: next.color_name,
      colorHex: next.color_hex,
    });
  };

  const unitPrice = product.base_price + (activeVariant?.price_adjustment ?? 0);

  return (
    <section
      aria-label="Varian Produk"
      className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">Varian Produk</h2>
        <span className="text-xs font-bold text-zinc-900">
          {formatRupiah(unitPrice)}
        </span>
      </div>

      <div>
        <span className="block text-xs font-medium text-zinc-600">
          Warna: <strong className="text-zinc-900">{colorName}</strong>
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {product.colors.map((c) => {
            const isSelected = c.name === colorName;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => handleSelectColor(c.name)}
                aria-label={`Pilih warna produk ${c.name}`}
                aria-pressed={isSelected}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  isSelected
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-zinc-300"
                  style={{ backgroundColor: c.hex }}
                />
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="block text-xs font-medium text-zinc-600">Ukuran</span>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {product.sizes.map((size) => {
            const variantForSize = product.variants.find(
              (v) => v.color_name === colorName && v.size === size
            );
            const isSelected = activeVariant?.size === size;

            return (
              <button
                key={size}
                type="button"
                disabled={!variantForSize || variantForSize.stock <= 0}
                onClick={() => handleSelectSize(size)}
                aria-pressed={isSelected}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  !variantForSize || variantForSize.stock <= 0
                    ? "cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400 line-through"
                    : isSelected
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
