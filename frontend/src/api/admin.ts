export type SalesPeriod = "today" | "month" | "lifetime";

export interface CategorySales {
  category: string;
  revenue: number;
  quantity: number;
  orderCount: number;
}

export interface SalesReport {
  period: string;
  from?: string;
  to?: string;
  totalRevenue: number;
  totalOrders: number;
  totalItems: number;
  categories: CategorySales[];
}

const API_BASE = import.meta.env.VITE_API_URL ?? "";
const TOKEN_KEY = "burger_shop_admin_token";

export function getAdminToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken(): void {
  sessionStorage.removeItem(TOKEN_KEY);
}

export async function adminLogin(
  username: string,
  password: string
): Promise<void> {
  const res = await fetch(`${API_BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { error?: string }).error ?? "Login failed"
    );
  }
  const data = await res.json();
  setAdminToken(data.token);
  await touchAdminSession();
}

export async function touchAdminSession(): Promise<void> {
  const token = getAdminToken();
  if (!token) return;
  try {
    await fetch(`${API_BASE}/api/admin/session`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    /* ignore */
  }
}

export async function fetchSalesReport(
  period: SalesPeriod
): Promise<SalesReport> {
  const token = getAdminToken();
  if (!token) throw new Error("Not logged in");

  const res = await fetch(
    `${API_BASE}/api/admin/sales?period=${encodeURIComponent(period)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (res.status === 401) {
    clearAdminToken();
    throw new Error("Session expired — please log in again");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { error?: string }).error ?? "Failed to load sales"
    );
  }
  return res.json();
}
