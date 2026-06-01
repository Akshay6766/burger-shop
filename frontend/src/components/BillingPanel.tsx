import { useEffect, useState } from "react";
import type { CartItem } from "../types";
import { lineTotal, MAX_QUANTITY } from "../lib/cart";
import { formatINR } from "../lib/currency";

interface Props {
  items: CartItem[];
  total: number;
  nextToken: number;
  onIncrement: (id: number) => void;
  onDecrement: (id: number) => void;
  onRemove: (id: number) => void;
  onClear: () => void;
  onPrint: () => void;
}

export function BillingPanel({
  items,
  total,
  nextToken,
  onIncrement,
  onDecrement,
  onRemove,
  onClear,
  onPrint,
}: Props) {
  const [bumpTotal, setBumpTotal] = useState(false);

  useEffect(() => {
    setBumpTotal(true);
    const t = window.setTimeout(() => setBumpTotal(false), 200);
    return () => window.clearTimeout(t);
  }, [total, items]);

  return (
    <aside className="billing-panel" aria-label="Billing">
      <div className="token-display">Next token: #{nextToken}</div>

      <div className="cart-lines">
        {items.length === 0 ? (
          <p className="empty-msg">Cart is empty</p>
        ) : (
          items.map((item) => {
            const lt = lineTotal(item.price, item.quantity);
            return (
              <div key={item.id} className="cart-line">
                <span className="name">{item.name}</span>
                <span className="meta">
                  {formatINR(item.price)} × {item.quantity}
                </span>
                <span className="line-total">{formatINR(lt)}</span>
                <div className="qty-controls">
                  <button
                    type="button"
                    className="qty-btn"
                    aria-label={`Decrease ${item.name}`}
                    onClick={() => onDecrement(item.id)}
                  >
                    −
                  </button>
                  <span aria-live="polite">{item.quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    aria-label={`Increase ${item.name}`}
                    disabled={item.quantity >= MAX_QUANTITY}
                    onClick={() => onIncrement(item.id)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => onRemove(item.id)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className={`grand-total ${bumpTotal ? "bump" : ""}`}>
        Total: {formatINR(total)}
      </div>

      <div className="btn-row">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={items.length === 0}
          onClick={onClear}
        >
          Clear Cart (Esc)
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={items.length === 0}
          onClick={onPrint}
        >
          Print Bill (F9)
        </button>
      </div>
    </aside>
  );
}
