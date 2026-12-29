import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  key: string;
  productId: string;
  productSlug: string;
  productName: string;
  categorySlug: string;
  variantId: string;
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  unitPrice: number;
  maxStock: number;
  quantity: number;
  designId?: string | null;
  designTitle?: string | null;
  designPreviewUrl?: string | null;
}

export type AddCartItemInput = Omit<CartItem, "key">;

export function makeCartItemKey(
  variantId: string,
  designId?: string | null
): string {
  return `${variantId}::${designId ?? "plain"}`;
}

export function getCartTotalQuantity(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

interface CartStoreState {
  items: CartItem[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addItem: (input: AddCartItemInput) => CartItem | null;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  replaceItems: (items: CartItem[]) => void;
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addItem: (input) => {
        if (input.maxStock <= 0 || input.quantity <= 0) return null;

        const key = makeCartItemKey(input.variantId, input.designId);
        const existing = get().items.find((item) => item.key === key);

        if (existing) {
          const nextQuantity = Math.min(
            input.maxStock,
            existing.quantity + input.quantity
          );
          const updatedItem: CartItem = {
            ...existing,
            ...input,
            key,
            quantity: nextQuantity,
          };
          set((state) => ({
            items: state.items.map((item) =>
              item.key === key ? updatedItem : item
            ),
          }));
          return updatedItem;
        }

        const newItem: CartItem = {
          ...input,
          key,
          quantity: Math.min(input.maxStock, input.quantity),
        };
        set((state) => ({ items: [...state.items, newItem] }));
        return newItem;
      },

      updateQuantity: (key, quantity) => {
        if (quantity <= 0) {
          set((state) => ({
            items: state.items.filter((item) => item.key !== key),
          }));
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.key === key
              ? { ...item, quantity: Math.min(item.maxStock, quantity) }
              : item
          ),
        }));
      },

      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((item) => item.key !== key),
        })),

      clearCart: () => set({ items: [] }),

      replaceItems: (items) => set({ items }),
    }),
    {
      name: "kreasin-cart",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
