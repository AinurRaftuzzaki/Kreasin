import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { CategoryRow, ProductRow, ProductVariantRow } from "@/types";
import {
  enrichCatalogProducts,
  extractFilterOptions,
  filterAndSortProducts,
} from "./filter";
import { DEMO_CATEGORIES, DEMO_PRODUCTS, DEMO_VARIANTS } from "./mock-data";
import type {
  CatalogFilterParams,
  CatalogProduct,
  CatalogResult,
} from "./types";

export async function getCatalogData(
  params: CatalogFilterParams = {}
): Promise<CatalogResult> {
  let categories: CategoryRow[] = DEMO_CATEGORIES;
  let products: ProductRow[] = DEMO_PRODUCTS;
  let variants: ProductVariantRow[] = DEMO_VARIANTS;
  let isDemoData = true;

  if (hasSupabaseEnv()) {
    try {
      const supabase = await createClient();
      const [catRes, prodRes, varRes] = await Promise.all([
        supabase.from("categories").select("*").order("name"),
        supabase
          .from("products")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
        supabase.from("product_variants").select("*").eq("is_active", true),
      ]);

      if (
        !catRes.error &&
        !prodRes.error &&
        !varRes.error &&
        prodRes.data.length > 0
      ) {
        categories = catRes.data as CategoryRow[];
        products = prodRes.data as ProductRow[];
        variants = varRes.data as ProductVariantRow[];
        isDemoData = false;
      }
    } catch {
      // Fallback ke demo data jika koneksi Supabase gagal
    }
  }

  const enriched = enrichCatalogProducts(products, categories, variants);
  const { availableColors, availableSizes } = extractFilterOptions(enriched);
  const filteredProducts = filterAndSortProducts(enriched, params);

  return {
    products: filteredProducts,
    categories,
    availableColors,
    availableSizes,
    isDemoData,
  };
}

export async function getProductBySlug(slug: string): Promise<{
  product: CatalogProduct | null;
  isDemoData: boolean;
}> {
  const { products, isDemoData } = await getCatalogData();
  const product = products.find((p) => p.slug === slug) ?? null;
  return { product, isDemoData };
}
