import type { Metadata } from "next";
import { Suspense } from "react";
import { getCatalogData } from "@/features/catalog/queries";
import { EditorWorkspace } from "@/features/editor/components/EditorWorkspace";

export const metadata: Metadata = {
  title: "Editor Desain",
  description:
    "Studio canvas interaktif Kreasin untuk mendesain teks dan ilustrasi di produk kustom.",
};

interface EditorPageProps {
  searchParams: Promise<{ product?: string; variant?: string }>;
}

async function EditorContent({ searchParams }: EditorPageProps) {
  const params = await searchParams;
  const { products } = await getCatalogData();

  const product =
    (params.product
      ? products.find((p) => p.slug === params.product)
      : undefined) ?? products[0];

  if (!product) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center">
        <p className="text-base font-semibold text-zinc-900">
          Produk belum tersedia untuk dikustomisasi.
        </p>
      </div>
    );
  }

  return (
    <EditorWorkspace product={product} initialVariantId={params.variant} />
  );
}

export default function EditorPage({ searchParams }: EditorPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
      <Suspense
        fallback={
          <div className="h-[560px] animate-pulse rounded-3xl bg-zinc-200" />
        }
      >
        <EditorContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
