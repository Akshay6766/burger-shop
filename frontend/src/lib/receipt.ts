import type { CartItem } from "../types";
import { grandTotal, lineTotal, round2 } from "./cart";
import { formatINR } from "./currency";
import { STORE_ADDRESS, STORE_NAME, STORE_PHONE } from "./storeInfo";

export const CLOSING_MSG = "Thank you! Enjoy your meal.";

export interface ReceiptOrder {
  items: CartItem[];
  token: number;
  createdAt: Date;
}

function wrap(text: string, width: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= width) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function joinCols(left: string, right: string, width: number): string {
  if (left.length + right.length + 1 <= width) {
    return left + " ".repeat(width - left.length - right.length) + right;
  }
  return left;
}

/** Standalone receipt generator — no DOM dependency. */
export function generateReceipt(order: ReceiptOrder): string {
  const total = grandTotal(order.items);
  const dt = order.createdAt;
  const lines: string[] = [
    STORE_NAME.toUpperCase(),
    STORE_ADDRESS,
    STORE_PHONE,
    dt.toLocaleString("en-IN"),
    `Token #${order.token}`,
    "-".repeat(32),
  ];

  for (const it of order.items) {
    const lt = lineTotal(it.price, it.quantity);
    lines.push(joinCols(`${it.quantity}x ${it.name}`, formatINR(lt), 32));
    wrap(`@ ${formatINR(it.price)} ea`, 32).forEach((l) => lines.push(l));
  }

  lines.push("-".repeat(32));
  lines.push(joinCols("TOTAL", formatINR(total), 32));
  wrap(CLOSING_MSG, 32).forEach((l) => lines.push(l));

  const out: string[] = [];
  for (const l of lines) {
    wrap(l, 32).forEach((part) => out.push(part));
  }
  return out.join("\n");
}

export function orderFromCart(
  items: CartItem[],
  token: number,
  createdAt = new Date()
): ReceiptOrder {
  return {
    items: items.map((i) => ({
      ...i,
      price: round2(i.price),
    })),
    token,
    createdAt,
  };
}
