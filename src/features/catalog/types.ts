import type { CategoryRow, ProductRow, ProductVariantRow } from "@/types";

export type CatalogSortOption =
  "newest" | "price_asc" | "price_desc" | "name_asc";

export interface CatalogFilterParams {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  color?: string;
  size?: string;
  sort?: CatalogSortOption;
}

export interface ProductColorOption {
  name: string;
  hex: string;
}

export interface CatalogProduct extends ProductRow {
  category: CategoryRow;
  variants: ProductVariantRow[];
  minPrice: number;
  maxPrice: number;
  totalStock: number;
  colors: ProductColorOption[];
  sizes: string[];
}

export interface CatalogResult {
  products: CatalogProduct[];
  categories: CategoryRow[];
  availableColors: ProductColorOption[];
  availableSizes: string[];
  isDemoData: boolean;
}
