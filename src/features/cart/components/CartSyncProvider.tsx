"use client";

import { useEffect, useRef } from "react";
import { useCartStore } from "@/stores/cart-store";
import { syncCartOnLogin } from "../sync";

interface CartSyncProviderProps {
  isAuthenticated: boolean;
}

export function CartSyncProvider({ isAuthenticated }: CartSyncProviderProps) {
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const syncedRef = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || !hasHydrated || syncedRef.current) {
      return;
    }
    syncedRef.current = true;

    const guestItems = useCartStore.getState().items;
    void syncCartOnLogin(guestItems).then((mergedItems) => {
      if (mergedItems) {
        useCartStore.getState().replaceItems(mergedItems);
      }
    });
  }, [isAuthenticated, hasHydrated]);

  return null;
}
