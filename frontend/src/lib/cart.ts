import type { CartItem, MenuItem } from "../types";

export const MAX_QUANTITY = 99;

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function lineTotal(price: number, quantity: number): number {
  return round2(price * quantity);
}

export function grandTotal(items: CartItem[]): number {
  return round2(items.reduce((sum, i) => sum + lineTotal(i.price, i.quantity), 0));
}

export function addItem(cart: CartItem[], item: MenuItem): CartItem[] {
  const existing = cart.find((c) => c.id === item.id);
  if (existing) {
    if (existing.quantity >= MAX_QUANTITY) return cart;
    return cart.map((c) =>
      c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
    );
  }
  return [...cart, { id: item.id, name: item.name, price: item.price, quantity: 1 }];
}

export function incrementItem(cart: CartItem[], id: number): CartItem[] {
  return cart.map((c) => {
    if (c.id !== id) return c;
    if (c.quantity >= MAX_QUANTITY) return c;
    return { ...c, quantity: c.quantity + 1 };
  });
}

export function decrementItem(cart: CartItem[], id: number): CartItem[] {
  return cart
    .map((c) => {
      if (c.id !== id) return c;
      if (c.quantity <= 1) return null;
      return { ...c, quantity: c.quantity - 1 };
    })
    .filter((c): c is CartItem => c !== null);
}

export function removeItem(cart: CartItem[], id: number): CartItem[] {
  return cart.filter((c) => c.id !== id);
}

export function clearCart(): CartItem[] {
  return [];
}
