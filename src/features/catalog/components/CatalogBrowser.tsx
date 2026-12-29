"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import type { CategoryRow } from "@/types";
import { filterAndSortProducts } from "../filter";
import type {
  CatalogFilterParams,
  CatalogProduct,
  CatalogSortOption,
  ProductColorOption,
} from "../types";
import { ProductCard } from "./ProductCard";

interface CatalogBrowserProps {
  initialProducts: CatalogProduct[];
  categories: CategoryRow[];
  availableColors: ProductColorOption[];
  availableSizes: string[];
  initialFilters: CatalogFilterParams;
  isDemoData: boolean;
}

export function CatalogBrowser({
  initialProducts,
  categories,
  availableColors,
  availableSizes,
  initialFilters,
  isDemoData,
}: CatalogBrowserProps) {
  const [query, setQuery] = useState(initialFilters.q ?? "");
  const [category, setCategory] = useState(initialFilters.category ?? "");
  const [color, setColor] = useState(initialFilters.color ?? "");
  const [size, setSize] = useState(initialFilters.size ?? "");
  const [minPriceInput, setMinPriceInput] = useState(
    initialFilters.minPrice ? String(initialFilters.minPrice) : ""
  );
  const [maxPriceInput, setMaxPriceInput] = useState(
    initialFilters.maxPrice ? String(initialFilters.maxPrice) : ""
  );
  const [sort, setSort] = useState<CatalogSortOption>(
    initialFilters.sort ?? "newest"
  );
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const filteredProducts = useMemo(() => {
    const minPrice = minPriceInput ? Number(minPriceInput) : undefined;
    const maxPrice = maxPriceInput ? Number(maxPriceInput) : undefined;

    return filterAndSortProducts(initialProducts, {
      q: query,
      category,
      color,
      size,
      minPrice,
      maxPrice,
      sort,
    });
  }, [
    initialProducts,
    query,
    category,
    color,
    size,
    minPriceInput,
    maxPriceInput,
    sort,
  ]);

  const hasActiveFilter = Boolean(
    query || category || color || size || minPriceInput || maxPriceInput
  );

  const resetFilters = () => {
    setQuery("");
    setCategory("");
    setColor("");
    setSize("");
    setMinPriceInput("");
    setMaxPriceInput("");
    setSort("newest");
  };

  return (
    <div className="space-y-6">
      {isDemoData ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          Menampilkan data katalog demo bawaan. Hubungkan proyek Supabase di{" "}
          <code className="font-mono font-semibold">.env.local</code> untuk
          memuat data dari database.
        </div>
      ) : null}

      {/* Bar Pencarian, Kategori Cepat, & Sorting */}
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kaos, tote bag, mug..."
            aria-label="Cari produk"
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pr-4 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowMobileFilters((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filter
          </button>

          <label htmlFor="sort-select" className="sr-only">
            Urutkan produk
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value as CatalogSortOption)}
            className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-medium text-zinc-800 focus:border-zinc-900 focus:outline-none"
          >
            <option value="newest">Terbaru</option>
            <option value="price_asc">Harga: Terendah</option>
            <option value="price_desc">Harga: Tertinggi</option>
            <option value="name_asc">Nama: A-Z</option>
          </select>
        </div>
      </div>

      {/* Pills Kategori */}
      <div
        role="tablist"
        aria-label="Filter kategori produk"
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={category === ""}
          onClick={() => setCategory("")}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
            category === ""
              ? "bg-zinc-900 text-white"
              : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
          }`}
        >
          Semua Produk
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.slug}
            onClick={() => setCategory(cat.slug)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              category === cat.slug
                ? "bg-zinc-900 text-white"
                : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Sidebar Filter */}
        <aside
          className={`space-y-6 rounded-2xl border border-zinc-200 bg-white p-5 lg:block lg:self-start ${
            showMobileFilters ? "block" : "hidden"
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-900">Filter</h2>
            {hasActiveFilter ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            ) : null}
          </div>

          {/* Rentang Harga */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
              Rentang Harga (Rp)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                step={5000}
                placeholder="Min"
                aria-label="Harga minimum"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
              />
              <input
                type="number"
                min={0}
                step={5000}
                placeholder="Maks"
                aria-label="Harga maksimum"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Warna */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold tracking-wider text-zinc-50 uppercase">
              Warna
            </p>
            <div className="flex flex-wrap gap-2">
              {availableColors.map((c) => {
                const isSelected = color.toLowerCase() === c.name.toLowerCase();
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColor(isSelected ? "" : c.name)}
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

          {/* Ukuran */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
              Ukuran
            </p>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map((s) => {
                const isSelected = size.toLowerCase() === s.toLowerCase();
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(isSelected ? "" : s)}
                    aria-pressed={isSelected}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      isSelected
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Grid Produk */}
        <section className="lg:col-span-3" aria-label="Daftar produk">
          <p className="mb-4 text-sm text-zinc-600">
            Menampilkan{" "}
            <span className="font-semibold text-zinc-900">
              {filteredProducts.length}
            </span>{" "}
            produk
          </p>

          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
              <p className="text-base font-semibold text-zinc-900">
                Tidak ada produk yang cocok
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Coba ubah kata kunci pencarian atau reset filter yang aktif.
              </p>
              {hasActiveFilter ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
                >
                  Reset Semua Filter
                </button>
              ) : null}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
