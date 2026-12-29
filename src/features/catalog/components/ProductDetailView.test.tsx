import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { enrichCatalogProducts } from "../filter";
import { DEMO_CATEGORIES, DEMO_PRODUCTS, DEMO_VARIANTS } from "../mock-data";
import { ProductDetailView } from "./ProductDetailView";

describe("ProductDetailView", () => {
  const [kaos] = enrichCatalogProducts(
    DEMO_PRODUCTS,
    DEMO_CATEGORIES,
    DEMO_VARIANTS
  );

  it("memperbarui harga, stok, SKU, dan tautan kustomisasi saat varian dipilih", () => {
    expect(kaos).toBeDefined();
    render(<ProductDetailView product={kaos!} isDemoData={true} />);

    // Default varian pertama (Hitam, S, Rp 89.000)
    expect(screen.getByText(/89\.000/)).toBeInTheDocument();
    expect(screen.getByText(/SKU: KCC30-BLK-S/)).toBeInTheDocument();

    // Pilih ukuran XL (+Rp 5.000 => Rp 94.000)
    fireEvent.click(screen.getByRole("button", { name: "XL" }));
    expect(screen.getByText(/94\.000/)).toBeInTheDocument();
    expect(screen.getByText(/SKU: KCC30-BLK-XL/)).toBeInTheDocument();

    // Tautan Kustomisasi mengarah ke /editor dengan slug & variant id
    const customizeLink = screen.getByRole("link", {
      name: /Kustomisasi Desain/i,
    });
    expect(customizeLink).toHaveAttribute(
      "href",
      "/editor?product=kaos-cotton-combed-30s&variant=v-4"
    );
  });

  it("dapat mengganti sisi galeri depan dan belakang", () => {
    render(<ProductDetailView product={kaos!} isDemoData={true} />);
    fireEvent.click(screen.getByRole("button", { name: "Belakang" }));
    expect(
      screen.getAllByRole("img", { name: /sisi belakang/i }).length
    ).toBeGreaterThanOrEqual(1);
  });
});
