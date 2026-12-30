import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useCartStore } from "@/stores/cart-store";
import { CheckoutView } from "./CheckoutView";

describe("CheckoutView", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], hasHydrated: true });
  });

  it("menampilkan pesan kosong jika keranjang kosong", () => {
    render(<CheckoutView />);
    expect(screen.getByText(/Keranjang kosong/i)).toBeInTheDocument();
  });

  it("memperbarui ongkos kirim dan total pembayaran saat kurir dipilih", () => {
    useCartStore.getState().addItem({
      productId: "p-1",
      productSlug: "kaos-cotton-combed-30s",
      productName: "Kaos Cotton Combed 30s",
      categorySlug: "kaos",
      variantId: "v-1",
      sku: "KCC30-BLK-M",
      colorName: "Hitam",
      colorHex: "#18181b",
      size: "M",
      unitPrice: 100000,
      maxStock: 10,
      quantity: 1,
    });

    render(<CheckoutView />);

    // Default JNE Reguler Rp 18.000 => Total Rp 118.000
    expect(screen.getByText(/118\.000/)).toBeInTheDocument();

    // Pilih JNE YES Rp 32.000 => Total Rp 132.000
    fireEvent.click(screen.getByLabelText(/JNE YES/i));
    expect(screen.getByText(/132\.000/)).toBeInTheDocument();
  });
});
