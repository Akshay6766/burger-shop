import { useCallback, useEffect, useState } from "react";
import type { CartItem, MenuItem } from "../types";
import * as cartOps from "../lib/cart";
import { clearStoredCart, loadCart, saveCart } from "../lib/storage";

export function useCart(initial: CartItem[] = []) {
  const [items, setItems] = useState<CartItem[]>(initial);
  const [flash, setFlash] = useState<number | null>(null);

  const persist = useCallback((next: CartItem[]) => {
    setItems(next);
    saveCart(next);
  }, []);

  useEffect(() => {
    const stored = loadCart();
    if (stored && stored.length > 0) setItems(stored);
  }, []);

  const add = useCallback(
    (item: MenuItem) => {
      persist(cartOps.addItem(items, item));
      setFlash(item.id);
      window.setTimeout(() => setFlash(null), 300);
    },
    [items, persist]
  );

  const increment = useCallback(
    (id: number) => persist(cartOps.incrementItem(items, id)),
    [items, persist]
  );

  const decrement = useCallback(
    (id: number) => persist(cartOps.decrementItem(items, id)),
    [items, persist]
  );

  const remove = useCallback(
    (id: number) => {
      try {
        persist(cartOps.removeItem(items, id));
      } catch {
        // leave cart unchanged per requirements
      }
    },
    [items, persist]
  );

  const clear = useCallback(() => {
    persist(cartOps.clearCart());
    clearStoredCart();
  }, [persist]);

  const total = cartOps.grandTotal(items);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return {
    items,
    total,
    count,
    flash,
    add,
    increment,
    decrement,
    remove,
    clear,
    setItems: persist,
  };
}
