export interface MenuItem {
  id: number;
  name: string;
  category: string;
  price: number;
}

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

export interface MenuResponse {
  categories: string[];
  items: MenuItem[];
}

export interface OrderResponse {
  token: number;
  grandTotal: number;
  receipt: string;
  createdAt: string;
}

export type ThemeMode = "dark" | "light";
