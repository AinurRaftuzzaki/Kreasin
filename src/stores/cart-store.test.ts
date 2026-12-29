import { beforeEach, describe, expect, it } from "vitest";
import {
  getCartSubtotal,
  getCartTotalQuantity,
  useCartStore,
} from "./cart-store";

const SAMPLE_ITEM = {
  productId: "p-1",
  productSlug: "kaos-cotton-combed-30s",
  productName: "Kaos Cotton Combed 30s",
  categorySlug: "kaos",
  variantId: "v-1",
  sku: "KCC30-BLK-M",
  colorName: "Hitam",
  colorHex: "#18181b",
  size: "M",
  unitPrice: 89000,
  maxStock: 5,
  quantity: 2,
};

describe("useCartStore", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], hasHydrated: true });
  });

  it("menambahkan item dan menggabungkan jumlah untuk varian + desain yang sama dengan batas stok", () => {
    useCartStore.getState().addItem(SAMPLE_ITEM);
    useCartStore.getState().addItem({ ...SAMPLE_ITEM, quantity: 4 });

    const items = useCartStore.getState().items;
    expect(items).toHaveLength(1);
    expect(items[0]?.quantity).toBe(5);
    expect(getCartTotalQuantity(items)).toBe(5);
    expect(getCartSubtotal(items)).toBe(445000);
  });

  it("memisahkan item jika memiliki designId yang berbeda", () => {
    useCartStore.getState().addItem(SAMPLE_ITEM);
    useCartStore.getState().addItem({
      ...SAMPLE_ITEM,
      designId: "d-1",
      designTitle: "Desain Kucing",
      quantity: 1,
    });

    expect(useCartStore.getState().items).toHaveLength(2);
  });

  it("mengubah jumlah dan menghapus item ketika jumlah <= 0", () => {
    const added = useCartStore.getState().addItem(SAMPLE_ITEM);
    expect(added).not.toBeNull();

    useCartStore.getState().updateQuantity(added!.key, 3);
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);

    useCartStore.getState().updateQuantity(added!.key, 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});
