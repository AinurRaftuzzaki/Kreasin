"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { ProductSvgMockup } from "@/components/product/ProductSvgMockup";
import { formatRupiah } from "@/lib/format";
import type { CatalogProduct } from "../types";

interface ProductCardProps {
  product: CatalogProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const activeColor = product.colors[selectedColorIndex] ?? {
    name: "Default",
    hex: "#fafafa",
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md">
      <Link
        href={`/produk/${product.slug}`}
        className="relative flex aspect-square items-center justify-center bg-zinc-100/80 p-6"
      >
        <ProductSvgMockup
          categorySlug={product.category.slug}
          colorHex={activeColor.hex}
          className="h-44 w-44 transition duration-300 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-zinc-700 shadow-xs backdrop-blur">
            {product.category.name}
          </span>
          {product.is_customizable ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-2.5 py-0.5 text-xs font-medium text-white">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Kustom
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/produk/${product.slug}`}
            className="text-base font-semibold text-zinc-900 transition hover:text-zinc-600"
          >
            {product.name}
          </Link>
        </div>

        <p className="mt-1 line-clamp-2 text-sm text-zinc-500">
          {product.description}
        </p>

        <div className="mt-4 flex items-center gap-1.5">
          {product.colors.map((color, idx) => (
            <button
              key={color.name}
              type="button"
              onClick={() => setSelectedColorIndex(idx)}
              title={color.name}
              aria-label={`Pilih warna ${color.name}`}
              aria-pressed={idx === selectedColorIndex}
              className={`h-5 w-5 rounded-full border transition ${
                idx === selectedColorIndex
                  ? "border-zinc-400 ring-2 ring-zinc-900 ring-offset-2"
                  : "border-zinc-300 hover:scale-110"
              }`}
              style={{ backgroundColor: color.hex }}
            />
          ))}
          <span className="ml-1 text-xs text-zinc-500">
            {product.sizes.join(" · ")}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <div>
            <p className="text-xs text-zinc-500">Mulai dari</p>
            <p className="text-base font-bold text-zinc-900">
              {formatRupiah(product.minPrice)}
            </p>
          </div>
          <Link
            href={`/produk/${product.slug}`}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-900 hover:text-white"
          >
            Lihat Detail
          </Link>
        </div>
      </div>
    </article>
  );
}
