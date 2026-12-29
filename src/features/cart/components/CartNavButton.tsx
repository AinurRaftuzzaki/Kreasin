"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getCartTotalQuantity, useCartStore } from "@/stores/cart-store";

export function CartNavButton() {
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const count = hasHydrated ? getCartTotalQuantity(items) : 0;

  return (
    <Link
      href="/keranjang"
      aria-label={`Keranjang belanja (${count} item)`}
      className="relative inline-flex items-center justify-center rounded-lg border border-zinc-200 p-2 text-zinc-700 transition hover:bg-zinc-100"
    >
      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
      {count > 0 ? (
        <span className="absolute -top-1.5 -right-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-zinc-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
