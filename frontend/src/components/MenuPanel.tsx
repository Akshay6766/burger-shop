import { useMemo } from "react";
import { formatINR } from "../lib/currency";
import type { MenuItem } from "../types";

interface Props {
  items: MenuItem[];
  categories: string[];
  activeCategory: string;
  search: string;
  cartIds: Set<number>;
  flashId: number | null;
  onCategory: (cat: string) => void;
  onSearch: (q: string) => void;
  onAdd: (item: MenuItem) => void;
  searchRef: React.RefObject<HTMLInputElement>;
}

export function MenuPanel({
  items,
  categories,
  activeCategory,
  search,
  cartIds,
  flashId,
  onCategory,
  onSearch,
  onAdd,
  searchRef,
}: Props) {
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q.length >= 1) {
      return items.filter((i) => i.name.toLowerCase().includes(q));
    }
    return items.filter((i) => i.category === activeCategory);
  }, [items, activeCategory, search]);

  const searching = search.trim().length >= 1;

  return (
    <section className="menu-panel" aria-label="Menu">
      <input
        ref={searchRef}
        className="search-bar"
        type="search"
        placeholder="Search menu… (press /)"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        aria-label="Search menu items"
      />

      {!searching && (
        <div className="category-tabs" role="tablist">
          {categories.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={cat === activeCategory}
              className={`tab ${cat === activeCategory ? "active" : ""}`}
              onClick={() => onCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="empty-msg">No items found</p>
      ) : (
        <div className="menu-grid">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`menu-card ${cartIds.has(item.id) ? "in-cart" : ""} ${
                flashId === item.id ? "flash" : ""
              }`}
              onClick={() => onAdd(item)}
              aria-label={`Add ${item.name}`}
            >
              <span>{item.name}</span>
              <span className="price">{formatINR(item.price)}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
