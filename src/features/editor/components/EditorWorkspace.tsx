"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, Type } from "lucide-react";
import type { CatalogProduct } from "@/features/catalog/types";
import { useEditorStore } from "@/stores/editor-store";
import { TextInspector } from "./TextInspector";

const EditorCanvas = dynamic(
  () => import("./EditorCanvas").then((mod) => mod.EditorCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto aspect-square w-full max-w-[500px] animate-pulse rounded-3xl bg-zinc-200" />
    ),
  }
);

interface EditorWorkspaceProps {
  product: CatalogProduct;
  initialVariantId?: string;
}

export function EditorWorkspace({
  product,
  initialVariantId,
}: EditorWorkspaceProps) {
  const activeSide = useEditorStore((s) => s.activeSide);
  const setActiveSide = useEditorStore((s) => s.setActiveSide);
  const addTextLayer = useEditorStore((s) => s.addTextLayer);
  const initEditor = useEditorStore((s) => s.initEditor);

  const initialVariant =
    product.variants.find((v) => v.id === initialVariantId) ??
    product.variants.find((v) => v.stock > 0) ??
    product.variants[0];

  useEffect(() => {
    if (!initialVariant) return;
    initEditor({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      categorySlug: product.category.slug,
      variantId: initialVariant.id,
      colorName: initialVariant.color_name,
      colorHex: initialVariant.color_hex,
    });
  }, [initEditor, product, initialVariant]);

  const printArea =
    activeSide === "front"
      ? product.print_area_config.front
      : product.print_area_config.back;

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href={`/produk/${product.slug}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Produk
          </Link>
          <div>
            <h1 className="text-sm font-bold text-zinc-900 sm:text-base">
              Editor: {product.name}
            </h1>
            <p className="text-xs text-zinc-500">
              Varian {initialVariant?.color_name ?? "-"} · Ukuran{" "}
              {initialVariant?.size ?? "-"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1">
            <button
              type="button"
              onClick={() => setActiveSide("front")}
              aria-pressed={activeSide === "front"}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeSide === "front"
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Sisi Depan
            </button>
            <button
              type="button"
              onClick={() => setActiveSide("back")}
              aria-pressed={activeSide === "back"}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeSide === "back"
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Sisi Belakang
            </button>
          </div>

          <button
            type="button"
            onClick={() => addTextLayer()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
          >
            <Type className="h-4 w-4" aria-hidden="true" />
            Tambah Teks
          </button>
        </div>
      </div>

      {/* Area Kerja: Canvas + Inspector */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <EditorCanvas printArea={printArea} />
          <p className="mt-3 text-center text-xs text-zinc-500">
            Klik objek untuk menggeser, mengubah ukuran, atau memutar di dalam
            area garis putus-putus.
          </p>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <TextInspector />
        </aside>
      </div>
    </div>
  );
}
