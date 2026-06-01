import type { MenuResponse, OrderResponse } from "../types";
import type { CartItem } from "../types";

const API_BASE = import.meta.env.VITE_API_URL ?? "";

export async function fetchMenu(): Promise<MenuResponse> {
  const res = await fetch(`${API_BASE}/api/menu`);
  if (!res.ok) throw new Error("Failed to load menu");
  return res.json();
}

export async function fetchNextToken(): Promise<number> {
  const res = await fetch(`${API_BASE}/api/token/next`);
  if (!res.ok) throw new Error("Failed to load token");
  const data = await res.json();
  return data.nextToken as number;
}

export async function createOrder(items: CartItem[]): Promise<OrderResponse> {
  const res = await fetch(`${API_BASE}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: items.map((i) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
      })),
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? "Order failed");
  }
  return res.json();
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    return res.ok;
  } catch {
    return false;
  }
}
