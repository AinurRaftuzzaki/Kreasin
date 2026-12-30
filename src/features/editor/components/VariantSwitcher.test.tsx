import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { enrichCatalogProducts } from "@/features/catalog/filter";
import {
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_VARIANTS,
} from "@/features/catalog/mock-data";
import { useEditorStore } from "@/stores/editor-store";
import { VariantSwitcher } from "./VariantSwitcher";

describe("VariantSwitcher", () => {
  const [kaos] = enrichCatalogProducts(
    DEMO_PRODUCTS,
    DEMO_CATEGORIES,
    DEMO_VARIANTS
  );

  beforeEach(() => {
    expect(kaos).toBeDefined();
    const first = kaos!.variants[0]!;
    useEditorStore.getState().initEditor({
      productId: kaos!.id,
      productSlug: kaos!.slug,
      productName: kaos!.name,
      categorySlug: kaos!.category.slug,
      variantId: first.id,
      colorName: first.color_name,
      colorHex: first.color_hex,
    });
  });

  it("mengubah warna dan ukuran varian di store editor serta memperbarui harga", () => {
    render(<VariantSwitcher product={kaos!} />);

    fireEvent.click(
      screen.getByRole("button", { name: "Pilih warna produk Putih" })
    );
    expect(useEditorStore.getState().colorName).toBe("Putih");
    expect(useEditorStore.getState().colorHex).toBe("#fafafa");

    fireEvent.click(
      screen.getByRole("button", { name: "Pilih warna produk Hitam" })
    );
    fireEvent.click(screen.getByRole("button", { name: "XL" }));
    expect(screen.getByText(/94\.000/)).toBeInTheDocument();
  });
});
