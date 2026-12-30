"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type Konva from "konva";
import {
  ArrowLeft,
  Check,
  Download,
  Eye,
  ImagePlus,
  Loader2,
  Redo2,
  Save,
  ShoppingBag,
  Type,
  Undo2,
} from "lucide-react";
import type { CatalogProduct } from "@/features/catalog/types";
import type { DesignDocumentLayers } from "@/features/editor/types";
import {
  buildExportFilename,
  downloadDataUrl,
  exportCompositeMockupPng,
} from "@/features/editor/export-png";
import {
  loadImageDimensions,
  readFileAsDataUrl,
  validateImageFile,
} from "@/features/editor/upload";
import { useCartStore } from "@/stores/cart-store";
import { useEditorStore } from "@/stores/editor-store";
import { LayersPanel } from "./LayersPanel";
import { MockupPreviewModal } from "./MockupPreviewModal";
import { TextInspector } from "./TextInspector";
import { VariantSwitcher } from "./VariantSwitcher";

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
  initialDesign?: {
    id: string;
    title: string;
    layers: DesignDocumentLayers;
  };
}

export function EditorWorkspace({
  product,
  initialVariantId,
  initialDesign,
}: EditorWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const mockupContainerRef = useRef<HTMLDivElement | null>(null);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [cartNotice, setCartNotice] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const designId = useEditorStore((s) => s.designId);
  const designTitle = useEditorStore((s) => s.designTitle);
  const setDesignMeta = useEditorStore((s) => s.setDesignMeta);
  const activeSide = useEditorStore((s) => s.activeSide);
  const variantId = useEditorStore((s) => s.variantId);
  const colorName = useEditorStore((s) => s.colorName);
  const setActiveSide = useEditorStore((s) => s.setActiveSide);
  const addTextLayer = useEditorStore((s) => s.addTextLayer);
  const addImageLayer = useEditorStore((s) => s.addImageLayer);
  const initEditor = useEditorStore((s) => s.initEditor);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const canUndo = useEditorStore((s) => s.past.length > 0);
  const canRedo = useEditorStore((s) => s.future.length > 0);

  const initialVariant =
    product.variants.find((v) => v.id === initialVariantId) ??
    product.variants.find((v) => v.stock > 0) ??
    product.variants[0];

  const activeVariant =
    product.variants.find((v) => v.id === variantId) ?? initialVariant;

  useEffect(() => {
    if (!initialVariant) return;
    initEditor({
      designId: initialDesign?.id ?? null,
      designTitle: initialDesign?.title ?? `Desain ${product.name}`,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      categorySlug: product.category.slug,
      variantId: initialVariant.id,
      colorName: initialVariant.color_name,
      colorHex: initialVariant.color_hex,
      layers: initialDesign?.layers,
    });
  }, [initEditor, product, initialVariant, initialDesign]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          useEditorStore.getState().redo();
        } else {
          useEditorStore.getState().undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        useEditorStore.getState().redo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError(null);
    const validation = validateImageFile(file);
    if (!validation.ok) {
      setUploadError(validation.error);
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const { width, height } = await loadImageDimensions(dataUrl);
      addImageLayer({
        src: dataUrl,
        width,
        height,
        name: file.name.replace(/\.[^/.]+$/, "").slice(0, 24) || "Gambar",
      });
    } catch {
      setUploadError("Gagal memproses file gambar. Silakan coba lagi.");
    }
  };

  const renderCompositePng = async (): Promise<string | null> => {
    if (!stageRef.current) return null;
    const svgEl = mockupContainerRef.current?.querySelector("svg") ?? null;
    return exportCompositeMockupPng(svgEl, stageRef.current, 2);
  };

  const handleOpenPreview = async () => {
    const dataUrl = await renderCompositePng();
    if (!dataUrl) return;
    setPreviewUrl(dataUrl);
    setIsPreviewOpen(true);
  };

  const handleDownloadPng = async () => {
    const dataUrl = previewUrl ?? (await renderCompositePng());
    if (!dataUrl) return;
    downloadDataUrl(
      dataUrl,
      buildExportFilename(product.slug, activeSide, "mockup")
    );
  };

  const handleSaveDesign = async () => {
    setSaveError(null);
    setSaveNotice(null);
    setIsSaving(true);

    try {
      const previewDataUrl = await renderCompositePng();
      const layers = useEditorStore.getState().layers;

      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(designId ? { id: designId } : {}),
          productId: product.id,
          variantId: activeVariant?.id ?? null,
          title: designTitle.trim() || `Desain ${product.name}`,
          layers,
          ...(activeSide === "front" && previewDataUrl
            ? { frontPreviewDataUrl: previewDataUrl }
            : {}),
          ...(activeSide === "back" && previewDataUrl
            ? { backPreviewDataUrl: previewDataUrl }
            : {}),
        }),
      });

      const data = (await res.json()) as {
        design?: { id: string; title: string };
        error?: string;
      };

      if (!res.ok || !data.design) {
        setSaveError(data.error ?? "Gagal menyimpan desain.");
        return;
      }

      setDesignMeta({
        designId: data.design.id,
        designTitle: data.design.title,
      });
      setSaveNotice(`Desain "${data.design.title}" berhasil disimpan ke akun.`);
    } catch {
      setSaveError("Terjadi kesalahan saat menyimpan desain.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddCustomToCart = async () => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    const dataUrl = await renderCompositePng();
    const customKey = `custom-${Date.now()}`;

    useCartStore.getState().addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      categorySlug: product.category.slug,
      variantId: activeVariant.id,
      sku: activeVariant.sku,
      colorName: activeVariant.color_name,
      colorHex: activeVariant.color_hex,
      size: activeVariant.size,
      unitPrice: product.base_price + activeVariant.price_adjustment,
      maxStock: activeVariant.stock,
      quantity: 1,
      designId: customKey,
      designTitle: `Kustom ${product.name}`,
      designPreviewUrl: dataUrl,
    });

    setCartNotice(
      `Desain kustom ${product.name} (${activeVariant.color_name}, ${activeVariant.size}) ditambahkan ke keranjang.`
    );
  };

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
            <input
              type="text"
              aria-label="Judul desain"
              value={designTitle}
              onChange={(e) => setDesignMeta({ designTitle: e.target.value })}
              className="w-44 rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-bold text-zinc-900 hover:border-zinc-200 focus:border-zinc-900 focus:bg-white focus:outline-none sm:w-56 sm:text-base"
            />
            <p className="px-1.5 text-xs text-zinc-500">
              {product.name} · {colorName || "-"} · {activeVariant?.size ?? "-"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Undo / Redo */}
          <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              aria-label="Urungkan (Undo)"
              title="Undo (Ctrl+Z)"
              className="rounded-lg p-1.5 text-zinc-700 transition hover:bg-white disabled:opacity-35"
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              aria-label="Ulangi (Redo)"
              title="Redo (Ctrl+Y)"
              className="rounded-lg p-1.5 text-zinc-700 transition hover:bg-white disabled:opacity-35"
            >
              <Redo2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Sisi Depan / Belakang */}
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

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Unggah file gambar"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Gambar
          </button>

          <button
            type="button"
            onClick={() => addTextLayer()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
          >
            <Type className="h-4 w-4" aria-hidden="true" />
            Teks
          </button>

          <button
            type="button"
            onClick={handleOpenPreview}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Preview
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Ekspor PNG
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveDesign}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50 disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            Simpan
          </button>

          <button
            type="button"
            disabled={!activeVariant || activeVariant.stock <= 0}
            onClick={handleAddCustomToCart}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            Keranjang
          </button>
        </div>
      </div>

      {uploadError || saveError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {uploadError ?? saveError}
        </div>
      ) : null}

      {saveNotice ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
        >
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            {saveNotice}
          </span>
          <Link
            href="/desain-saya"
            className="font-semibold underline underline-offset-2 hover:text-emerald-950"
          >
            Lihat Desain Saya
          </Link>
        </div>
      ) : null}

      {cartNotice ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
        >
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            {cartNotice}
          </span>
          <Link
            href="/keranjang"
            className="font-semibold underline underline-offset-2 hover:text-emerald-950"
          >
            Lihat Keranjang
          </Link>
        </div>
      ) : null}

      {/* Area Kerja: Canvas + Varian, Lapisan, & Inspector */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <EditorCanvas
            printArea={printArea}
            stageRef={stageRef}
            mockupContainerRef={mockupContainerRef}
          />
          <p className="mt-3 text-center text-xs text-zinc-500">
            Klik objek untuk menggeser, mengubah ukuran, atau memutar di dalam
            area garis putus-putus. Format gambar: PNG, JPG, WebP (maks. 5 MB).
          </p>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <VariantSwitcher product={product} />
          <LayersPanel />
          <TextInspector />
        </aside>
      </div>

      <MockupPreviewModal
        open={isPreviewOpen}
        previewUrl={previewUrl}
        productName={product.name}
        sideLabel={activeSide === "front" ? "Sisi Depan" : "Sisi Belakang"}
        onClose={() => setIsPreviewOpen(false)}
        onDownload={handleDownloadPng}
      />
    </div>
  );
}
