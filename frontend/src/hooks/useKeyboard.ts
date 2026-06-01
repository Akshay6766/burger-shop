import { useEffect } from "react";

interface Shortcuts {
  onSearch: () => void;
  onPrint: () => void;
  onClearCart: () => void;
  modalOpen: boolean;
}

export function useKeyboard({
  onSearch,
  onPrint,
  onClearCart,
  modalOpen,
}: Shortcuts) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && modalOpen) return;

      if (modalOpen) {
        return;
      }

      if (e.key === "/") {
        e.preventDefault();
        onSearch();
      } else if (e.key === "F9") {
        e.preventDefault();
        onPrint();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClearCart();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onSearch, onPrint, onClearCart, modalOpen]);
}
