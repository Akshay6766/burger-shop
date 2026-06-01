import type { CartItem } from "../types";

const CART_KEY = "burger_shop_cart";
const TOKEN_KEY = "burger_shop_token";
const TOKEN_DATE_KEY = "burger_shop_token_date";
const THEME_KEY = "burger_shop_theme";

export function loadCart(): CartItem[] | null {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(
      (i) =>
        typeof i.id === "number" &&
        typeof i.name === "string" &&
        typeof i.price === "number" &&
        Number.isInteger(i.quantity) &&
        i.quantity >= 1 &&
        i.quantity <= 99
    );
  } catch {
    return null;
  }
}

export function saveCart(cart: CartItem[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function clearStoredCart(): void {
  localStorage.removeItem(CART_KEY);
}

export function todayISO(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export function loadTokenState(): { token: number; date: string } | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const date = localStorage.getItem(TOKEN_DATE_KEY);
    if (token === null || date === null) return null;
    const n = parseInt(token, 10);
    if (Number.isNaN(n)) return null;
    return { token: n, date };
  } catch {
    return null;
  }
}

export function saveTokenState(token: number, date: string): void {
  localStorage.setItem(TOKEN_KEY, String(token));
  localStorage.setItem(TOKEN_DATE_KEY, date);
}

export function resetTokenForNewDay(): void {
  saveTokenState(0, todayISO());
}

export function loadTheme(): "dark" | "light" | null {
  const t = localStorage.getItem(THEME_KEY);
  if (t === "dark" || t === "light") return t;
  return null;
}

export function saveTheme(theme: "dark" | "light"): void {
  localStorage.setItem(THEME_KEY, theme);
}

export function syncDayBoundary(): {
  cart: CartItem[];
  token: number;
  warning: string | null;
} {
  const today = todayISO();
  let warning: string | null = null;
  let cart: CartItem[] = [];
  let token = 0;

  try {
    const stored = loadTokenState();
    if (stored && stored.date !== today) {
      resetTokenForNewDay();
      clearStoredCart();
      cart = [];
      token = 0;
    } else {
      cart = loadCart() ?? [];
      token = stored?.token ?? 0;
    }
  } catch {
    warning = "Storage data was reset due to corruption.";
    resetTokenForNewDay();
    clearStoredCart();
    cart = [];
    token = 0;
  }

  return { cart, token, warning };
}
