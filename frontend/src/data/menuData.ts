import type { MenuItem } from "../types";

/** Standalone menu data module — no UI imports. Prices in INR. */
export const FALLBACK_CATEGORIES = ["Burgers", "Fries", "Drinks", "Snacks"] as const;

export const FALLBACK_MENU: MenuItem[] = [
  { id: 1, name: "Classic Burger", category: "Burgers", price: 149 },
  { id: 2, name: "Cheese Burger", category: "Burgers", price: 169 },
  { id: 3, name: "Chicken Burger", category: "Burgers", price: 159 },
  { id: 4, name: "Double Patty Burger", category: "Burgers", price: 249 },
  { id: 5, name: "Veg Burger", category: "Burgers", price: 129 },
  { id: 6, name: "French Fries", category: "Fries", price: 79 },
  { id: 7, name: "Peri Peri Fries", category: "Fries", price: 99 },
  { id: 8, name: "Cheese Fries", category: "Fries", price: 109 },
  { id: 9, name: "Loaded Fries", category: "Fries", price: 129 },
  { id: 10, name: "Coke", category: "Drinks", price: 49 },
  { id: 11, name: "Pepsi", category: "Drinks", price: 49 },
  { id: 12, name: "Sprite", category: "Drinks", price: 49 },
  { id: 13, name: "Lime Soda", category: "Drinks", price: 59 },
  { id: 14, name: "Cold Coffee", category: "Drinks", price: 89 },
  { id: 15, name: "Nuggets", category: "Snacks", price: 119 },
  { id: 16, name: "Chicken Popcorn", category: "Snacks", price: 129 },
  { id: 17, name: "Sandwich", category: "Snacks", price: 139 },
  { id: 18, name: "Garlic Bread", category: "Snacks", price: 99 },
  { id: 19, name: "Wrap", category: "Snacks", price: 149 },
  { id: 20, name: "Onion Rings", category: "Snacks", price: 99 },
];
