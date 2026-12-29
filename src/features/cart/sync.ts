import type { CartItem } from "@/stores/cart-store";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function syncCartOnLogin(
  guestItems: CartItem[]
): Promise<CartItem[] | null> {
  const validItems = guestItems.filter((item) =>
    UUID_REGEX.test(item.variantId)
  );

  try {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: validItems.map((item) => ({
          variantId: item.variantId,
          designId:
            item.designId && UUID_REGEX.test(item.designId)
              ? item.designId
              : null,
          quantity: item.quantity,
        })),
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      synced?: boolean;
      items?: CartItem[] | null;
    };
    return data.synced && Array.isArray(data.items) ? data.items : null;
  } catch {
    return null;
  }
}

export async function syncCartItemMutation(
  variantId: string,
  designId: string | null | undefined,
  quantity: number
): Promise<void> {
  if (!UUID_REGEX.test(variantId)) return;

  try {
    await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        variantId,
        designId: designId && UUID_REGEX.test(designId) ? designId : null,
        quantity,
      }),
    });
  } catch {
    // Abaikan error jaringan; state lokal tetap tersimpan di Zustand
  }
}

export async function syncClearCart(): Promise<void> {
  try {
    await fetch("/api/cart", { method: "DELETE" });
  } catch {
    // Abaikan error jaringan
  }
}
