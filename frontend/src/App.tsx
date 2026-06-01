import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { checkHealth, createOrder, fetchMenu } from "./api/client";
import { BillingPanel } from "./components/BillingPanel";
import { MenuPanel } from "./components/MenuPanel";
import { Modal } from "./components/Modal";
import { FALLBACK_CATEGORIES, FALLBACK_MENU } from "./data/menuData";
import { useCart } from "./hooks/useCart";
import { useKeyboard } from "./hooks/useKeyboard";
import { useTheme } from "./hooks/useTheme";
import { useToken } from "./hooks/useToken";
import { lineTotal } from "./lib/cart";
import { formatINR } from "./lib/currency";
import { orderFromCart, type ReceiptOrder } from "./lib/receipt";
import { ReceiptPrint } from "./components/ReceiptPrint";
import { openAdminWindow } from "./lib/openAdmin";
import { syncDayBoundary } from "./lib/storage";
import type { MenuItem } from "./types";

type ModalKind = "none" | "confirm" | "clear" | "success";

export default function App() {
  const init = useMemo(() => syncDayBoundary(), []);
  const cart = useCart(init.cart);
  const token = useToken(init.token);
  const { theme, toggle } = useTheme();

  const [categories, setCategories] = useState<string[]>([...FALLBACK_CATEGORIES]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(FALLBACK_MENU);
  const [activeCategory, setActiveCategory] = useState<string>(FALLBACK_CATEGORIES[0]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalKind>("none");
  const [toast, setToast] = useState<string | null>(init.warning);
  const [apiOnline, setApiOnline] = useState(true);
  const [printOrder, setPrintOrder] = useState<ReceiptOrder | null>(null);
  const [confirmToken, setConfirmToken] = useState(0);

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchMenu()
      .then((data) => {
        if (data.categories.length) setCategories(data.categories);
        if (data.items.length) setMenuItems(data.items);
        setActiveCategory(data.categories[0] ?? FALLBACK_CATEGORIES[0]);
      })
      .catch(() => {
        setToast("Using offline menu — start the Go API for full features.");
      });
    checkHealth().then(setApiOnline);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const cartIds = useMemo(
    () => new Set(cart.items.map((i) => i.id)),
    [cart.items]
  );

  const focusSearch = useCallback(() => {
    searchRef.current?.focus();
  }, []);

  const startPrint = useCallback(() => {
    if (cart.items.length === 0) {
      setToast("Cart is empty — add items before printing.");
      return;
    }
    setConfirmToken(token.nextToken);
    setModal("confirm");
  }, [cart.items.length, token.nextToken]);

  const startClear = useCallback(() => {
    if (cart.items.length === 0) return;
    setModal("clear");
  }, [cart.items.length]);

  useKeyboard({
    onSearch: focusSearch,
    onPrint: startPrint,
    onClearCart: startClear,
    modalOpen: modal !== "none",
  });

  const finalizeOrder = async () => {
    try {
      const itemsSnapshot = [...cart.items];
      let assignedToken: number;

      if (apiOnline) {
        const res = await createOrder(itemsSnapshot);
        assignedToken = res.token;
        token.commitToken(assignedToken);
      } else {
        assignedToken = token.nextToken;
        token.commitToken(assignedToken);
      }

      setPrintOrder(orderFromCart(itemsSnapshot, assignedToken));
      setModal("none");
      cart.clear();

      window.setTimeout(() => {
        window.print();
      }, 100);
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Order failed");
      setModal("none");
    }
  };

  const confirmClear = () => {
    cart.clear();
    setModal("success");
    window.setTimeout(() => setModal("none"), 1200);
  };

  return (
    <>
      <header className="app-header">
        <h1>🍔 Burger Shop POS</h1>
        <div className="header-actions">
          <button
            type="button"
            className="admin-header-btn"
            onClick={() => openAdminWindow()}
            title="Open admin sales in new window"
          >
            Admin
          </button>
          <span title={apiOnline ? "API connected" : "API offline"}>
            <span className={`status-dot ${apiOnline ? "online" : "offline"}`} />
            {apiOnline ? "Online" : "Offline"}
          </span>
          <span className="badge-cart" aria-label="Items in cart">
            {cart.count}
          </span>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      <div className="pos-layout">
        <MenuPanel
          items={menuItems}
          categories={categories}
          activeCategory={activeCategory}
          search={search}
          cartIds={cartIds}
          flashId={cart.flash}
          onCategory={setActiveCategory}
          onSearch={setSearch}
          onAdd={cart.add}
          searchRef={searchRef}
        />
        <BillingPanel
          items={cart.items}
          total={cart.total}
          nextToken={token.nextToken}
          onIncrement={cart.increment}
          onDecrement={cart.decrement}
          onRemove={cart.remove}
          onClear={startClear}
          onPrint={startPrint}
        />
      </div>

      <Modal
        open={modal === "confirm"}
        title="Confirm order"
        confirmLabel="Print & complete"
        onConfirm={finalizeOrder}
        onCancel={() => setModal("none")}
      >
        <p>
          <strong>Token #{confirmToken}</strong>
        </p>
        <ul style={{ paddingLeft: "1.2rem", margin: "0.5rem 0" }}>
          {cart.items.map((i) => (
            <li key={i.id}>
              {i.name} × {i.quantity} —{" "}
              {formatINR(lineTotal(i.price, i.quantity))}
            </li>
          ))}
        </ul>
        <p>
          <strong>Total: {formatINR(cart.total)}</strong>
        </p>
      </Modal>

      <Modal
        open={modal === "clear"}
        title="Clear cart?"
        confirmLabel="Clear all"
        onConfirm={confirmClear}
        onCancel={() => setModal("none")}
      >
        <p>Remove all items from the current order?</p>
      </Modal>

      <Modal
        open={modal === "success"}
        title="Cart cleared"
        onCancel={() => setModal("none")}
        cancelLabel="OK"
      >
        <p>Ready for a new order.</p>
      </Modal>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

      <ReceiptPrint order={printOrder} />
    </>
  );
}
