import { grandTotal, lineTotal } from "../lib/cart";
import { formatINR } from "../lib/currency";
import { CLOSING_MSG } from "../lib/receipt";
import type { ReceiptOrder } from "../lib/receipt";
import { STORE_ADDRESS, STORE_NAME, STORE_PHONE } from "../lib/storeInfo";

interface Props {
  order: ReceiptOrder | null;
}

export function ReceiptPrint({ order }: Props) {
  if (!order) return null;

  const total = grandTotal(order.items);
  const dateStr = order.createdAt.toLocaleString("en-IN");

  return (
    <div className="receipt-print" aria-hidden="true">
      <header className="receipt-header">
        <h1 className="receipt-store-name">{STORE_NAME}</h1>
        <p className="receipt-address">{STORE_ADDRESS}</p>
        <p className="receipt-phone">{STORE_PHONE}</p>
      </header>

      <div className="receipt-meta">
        <span>{dateStr}</span>
        <span className="receipt-token">Token #{order.token}</span>
      </div>

      <hr className="receipt-rule" />

      <table className="receipt-items">
        <thead>
          <tr>
            <th className="col-item">Item</th>
            <th className="col-qty">Qty</th>
            <th className="col-rate">Rate</th>
            <th className="col-amt">Amt</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((it) => (
            <tr key={it.id}>
              <td className="col-item">{it.name}</td>
              <td className="col-qty">{it.quantity}</td>
              <td className="col-rate">{formatINR(it.price)}</td>
              <td className="col-amt">{formatINR(lineTotal(it.price, it.quantity))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <hr className="receipt-rule" />

      <div className="receipt-total-row">
        <span>GRAND TOTAL</span>
        <strong>{formatINR(total)}</strong>
      </div>

      <p className="receipt-footer">{CLOSING_MSG}</p>
    </div>
  );
}
