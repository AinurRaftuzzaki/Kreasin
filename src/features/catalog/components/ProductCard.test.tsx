import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { enrichCatalogProducts } from "../filter";
import { DEMO_CATEGORIES, DEMO_PRODUCTS, DEMO_VARIANTS } from "../mock-data";
import { ProductCard } from "./ProductCard";

describe("ProductCard", () => {
  it("menampilkan nama produk, harga, dan tautan ke halaman detail", () => {
    const [firstProduct] = enrichCatalogProducts(
      DEMO_PRODUCTS,
      DEMO_CATEGORIES,
      DEMO_VARIANTS
    );
    expect(firstProduct).toBeDefined();

    render(<ProductCard product={firstProduct!} />);

    expect(screen.getByText(firstProduct!.name)).toBeInTheDocument();
    expect(screen.getByText(/89\.000/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Lihat Detail/i })).toHaveAttribute(
      "href",
      `/produk/${firstProduct!.slug}`
    );
  });
});
