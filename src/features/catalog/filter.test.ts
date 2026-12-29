import { describe, expect, it } from "vitest";
import { enrichCatalogProducts, filterAndSortProducts } from "./filter";
import { DEMO_CATEGORIES, DEMO_PRODUCTS, DEMO_VARIANTS } from "./mock-data";

const products = enrichCatalogProducts(
  DEMO_PRODUCTS,
  DEMO_CATEGORIES,
  DEMO_VARIANTS
);

describe("filterAndSortProducts", () => {
  it("memfilter berdasarkan kata kunci pencarian", () => {
    const result = filterAndSortProducts(products, { q: "kanvas" });
    expect(result).toHaveLength(1);
    expect(result[0]?.slug).toBe("tote-bag-kanvas-premium");
  });

  it("memfilter berdasarkan kategori, warna, dan ukuran", () => {
    const result = filterAndSortProducts(products, {
      category: "kaos",
      color: "Cream",
      size: "M",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.slug).toBe("kaos-oversize-heavyweight-24s");
  });

  it("memfilter berdasarkan rentang harga", () => {
    const result = filterAndSortProducts(products, {
      minPrice: 55000,
      maxPrice: 95000,
    });
    expect(result.map((p) => p.slug)).toEqual([
      "kaos-cotton-combed-30s",
      "tote-bag-kanvas-premium",
    ]);
  });

  it("mengurutkan dari harga terendah ke tertinggi", () => {
    const result = filterAndSortProducts(products, { sort: "price_asc" });
    expect(result.map((p) => p.minPrice)).toEqual([
      45000, 59000, 89000, 119000,
    ]);
  });
});
