import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useCartStore } from "@/stores/cart-store";
import { CartView } from "./CartView";

describe("CartView", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], hasHydrated: true });
  });

  it("menampilkan state kosong saat tidak ada barang di keranjang", () => {
    render(<CartView />);
    expect(screen.getByText(/Keranjangmu masih kosong/i)).toBeInTheDocument();
  });

  it("menampilkan item, memperbarui jumlah, dan menghapus item", () => {
    useCartStore.getState().addItem({
      productId: "p-1",
      productSlug: "tote-bag-kanvas-premium",
      productName: "Tote Bag Kanvas Premium",
      categorySlug: "tote-bag",
      variantId: "v-14",
      sku: "TBK12-CRM-ALL",
      colorName: "Cream",
      colorHex: "#f5f0e6",
      size: "All Size",
      unitPrice: 59000,
      maxStock: 10,
      quantity: 1,
      designTitle: "Logo Studio",
    });

    render(<CartView />);

    expect(screen.getByText("Tote Bag Kanvas Premium")).toBeInTheDocument();
    expect(screen.getByText("Desain: Logo Studio")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Tambah jumlah Tote Bag Kanvas Premium/i,
      })
    );
    expect(useCartStore.getState().items[0]?.quantity).toBe(2);

    fireEvent.click(
      screen.getByRole("button", { name: /Hapus Tote Bag Kanvas Premium/i })
    );
    expect(screen.getByText(/Keranjangmu masih kosong/i)).toBeInTheDocument();
  });
});
