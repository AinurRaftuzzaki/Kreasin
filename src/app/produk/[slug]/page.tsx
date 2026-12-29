import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductDetailView } from "@/features/catalog/components/ProductDetailView";
import { getProductBySlug } from "@/features/catalog/queries";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);

  if (!product) {
    return { title: "Produk Tidak Ditemukan" };
  }

  return {
    title: product.name,
    description: product.description,
  };
}

async function ProductContent({ params }: ProductPageProps) {
  const { slug } = await params;
  const { product, isDemoData } = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetailView product={product} isDemoData={isDemoData} />;
}

function ProductDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
      <div className="aspect-square animate-pulse rounded-3xl bg-zinc-200" />
      <div className="space-y-4">
        <div className="h-6 w-28 animate-pulse rounded-full bg-zinc-200" />
        <div className="h-10 w-3/4 animate-pulse rounded-lg bg-zinc-200" />
        <div className="h-8 w-40 animate-pulse rounded-lg bg-zinc-200" />
        <div className="h-24 animate-pulse rounded-lg bg-zinc-200" />
        <div className="h-14 animate-pulse rounded-xl bg-zinc-200" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </main>
  );
}
