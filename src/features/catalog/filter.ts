import type { CategoryRow, ProductRow, ProductVariantRow } from "@/types";
import type {
  CatalogFilterParams,
  CatalogProduct,
  ProductColorOption,
} from "./types";

export function enrichCatalogProducts(
  products: ProductRow[],
  categories: CategoryRow[],
  variants: ProductVariantRow[]
): CatalogProduct[] {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return products
    .filter((p) => p.is_active)
    .map((product) => {
      const category = categoryMap.get(product.category_id) ?? {
        id: product.category_id,
        name: "Lainnya",
        slug: "lainnya",
        description: null,
        created_at: product.created_at,
      };
      const productVariants = variants.filter(
        (v) => v.product_id === product.id && v.is_active
      );

      const prices = productVariants.map(
        (v) => product.base_price + v.price_adjustment
      );
      const minPrice =
        prices.length > 0 ? Math.min(...prices) : product.base_price;
      const maxPrice =
        prices.length > 0 ? Math.max(...prices) : product.base_price;
      const totalStock = productVariants.reduce((sum, v) => sum + v.stock, 0);

      const colorMap = new Map<string, ProductColorOption>();
      const sizeSet = new Set<string>();
      for (const variant of productVariants) {
        if (!colorMap.has(variant.color_name)) {
          colorMap.set(variant.color_name, {
            name: variant.color_name,
            hex: variant.color_hex,
          });
        }
        sizeSet.add(variant.size);
      }

      return {
        ...product,
        category,
        variants: productVariants,
        minPrice,
        maxPrice,
        totalStock,
        colors: Array.from(colorMap.values()),
        sizes: Array.from(sizeSet),
      };
    });
}

export function extractFilterOptions(products: CatalogProduct[]): {
  availableColors: ProductColorOption[];
  availableSizes: string[];
} {
  const colorMap = new Map<string, ProductColorOption>();
  const sizeSet = new Set<string>();

  for (const product of products) {
    for (const color of product.colors) {
      if (!colorMap.has(color.name)) {
        colorMap.set(color.name, color);
      }
    }
    for (const size of product.sizes) {
      sizeSet.add(size);
    }
  }

  return {
    availableColors: Array.from(colorMap.values()),
    availableSizes: Array.from(sizeSet),
  };
}

export function filterAndSortProducts(
  products: CatalogProduct[],
  params: CatalogFilterParams
): CatalogProduct[] {
  const query = params.q?.trim().toLowerCase() ?? "";
  const category = params.category?.trim().toLowerCase() ?? "";
  const color = params.color?.trim().toLowerCase() ?? "";
  const size = params.size?.trim().toLowerCase() ?? "";
  const sort = params.sort ?? "newest";

  const filtered = products.filter((product) => {
    if (query) {
      const haystack =
        `${product.name} ${product.description} ${product.category.name}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (category && product.category.slug.toLowerCase() !== category) {
      return false;
    }

    if (
      params.minPrice !== undefined &&
      !Number.isNaN(params.minPrice) &&
      product.maxPrice < params.minPrice
    ) {
      return false;
    }

    if (
      params.maxPrice !== undefined &&
      !Number.isNaN(params.maxPrice) &&
      product.minPrice > params.maxPrice
    ) {
      return false;
    }

    if (color && !product.colors.some((c) => c.name.toLowerCase() === color)) {
      return false;
    }

    if (size && !product.sizes.some((s) => s.toLowerCase() === size)) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (sort) {
      case "price_asc":
        return a.minPrice - b.minPrice;
      case "price_desc":
        return b.minPrice - a.minPrice;
      case "name_asc":
        return a.name.localeCompare(b.name, "id");
      case "newest":
      default:
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }
  });
}
