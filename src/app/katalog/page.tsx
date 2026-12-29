import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser } from "@/features/catalog/components/CatalogBrowser";
import { getCatalogData } from "@/features/catalog/queries";
import type {
  CatalogFilterParams,
  CatalogSortOption,
} from "@/features/catalog/types";

export const metadata: Metadata = {
  title: "Katalog Produk",
  description:
    "Jelajahi koleksi kaos, tote bag, dan mug yang siap dikustomisasi di Kreasin.",
};

interface KatalogPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    color?: string;
    size?: string;
    sort?: string;
  }>;
}

function parseSort(value?: string): CatalogSortOption {
  if (
    value === "price_asc" ||
    value === "price_desc" ||
    value === "name_asc" ||
    value === "newest"
  ) {
    return value;
  }
  return "newest";
}

async function KatalogContent({ searchParams }: KatalogPageProps) {
  const raw = await searchParams;
  const initialFilters: CatalogFilterParams = {
    q: raw.q,
    category: raw.category,
    minPrice: raw.minPrice ? Number(raw.minPrice) : undefined,
    maxPrice: raw.maxPrice ? Number(raw.maxPrice) : undefined,
    color: raw.color,
    size: raw.size,
    sort: parseSort(raw.sort),
  };

  const allCatalog = await getCatalogData();

  return (
    <CatalogBrowser
      initialProducts={allCatalog.products}
      categories={allCatalog.categories}
      availableColors={allCatalog.availableColors}
      availableSizes={allCatalog.availableSizes}
      initialFilters={initialFilters}
      isDemoData={allCatalog.isDemoData}
    />
  );
}

function KatalogSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-16 animate-pulse rounded-2xl bg-zinc-200" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <div className="h-80 animate-pulse rounded-2xl bg-zinc-200" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-3 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-96 animate-pulse rounded-2xl bg-zinc-200"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function KatalogPage({ searchParams }: KatalogPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          Katalog Produk
        </h1>
        <p className="mt-2 text-sm text-zinc-600 sm:text-base">
          Pilih produk dasar berkualitas untuk langsung kamu desain sesuai gaya
          sendiri.
        </p>
      </div>

      <Suspense fallback={<KatalogSkeleton />}>
        <KatalogContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
