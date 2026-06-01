import { useCallback, useEffect, useState } from "react";
import {
  adminLogin,
  clearAdminToken,
  fetchSalesReport,
  getAdminToken,
  type SalesPeriod,
  type SalesReport,
} from "../api/admin";
import { formatINR } from "../lib/currency";
import { useInactivityLogout } from "../hooks/useInactivityLogout";

const PERIODS: { id: SalesPeriod; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "month", label: "This month" },
  { id: "lifetime", label: "Lifetime" },
];

const LIVE_POLL_MS = 5000;

interface ContentProps {
  standalone?: boolean;
  apiOnline: boolean;
}

export function AdminPanelContent({ standalone = false, apiOnline }: ContentProps) {
  const [loggedIn, setLoggedIn] = useState(() => !!getAdminToken());
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [period, setPeriod] = useState<SalesPeriod>("today");
  const [report, setReport] = useState<SalesReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [live, setLive] = useState(false);

  const handleSessionTimeout = useCallback(() => {
    setLoggedIn(false);
    setReport(null);
    setLive(false);
    setLoadError("Session ended after 5 minutes of inactivity. Please log in again.");
  }, []);

  useInactivityLogout(loggedIn, handleSessionTimeout);

  const loadReport = useCallback(
    async (p: SalesPeriod, silent = false) => {
      if (!apiOnline) {
        setLoadError("API is offline — start the backend to view sales.");
        setReport(null);
        setLive(false);
        return;
      }
      if (!silent) setLoading(true);
      setLoadError(null);
      try {
        const data = await fetchSalesReport(p);
        setReport(data);
        setLastUpdated(new Date());
        setLive(true);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Failed to load sales";
        setLoadError(msg);
        setLive(false);
        if (msg.includes("log in") || msg.includes("Session")) {
          setLoggedIn(false);
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [apiOnline]
  );

  useEffect(() => {
    setLoggedIn(!!getAdminToken());
  }, []);

  useEffect(() => {
    if (!loggedIn) return;
    loadReport(period, false);
  }, [loggedIn, period, loadReport]);

  useEffect(() => {
    if (!loggedIn || !apiOnline) return;
    const id = window.setInterval(() => {
      loadReport(period, true);
    }, LIVE_POLL_MS);
    return () => window.clearInterval(id);
  }, [loggedIn, period, apiOnline, loadReport]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!apiOnline) {
      setLoginError("API is offline — start the backend first.");
      return;
    }
    try {
      await adminLogin(username, password);
      setLoggedIn(true);
      setPassword("");
      setLoadError(null);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login failed");
    }
  };

  const handleLogout = () => {
    clearAdminToken();
    setLoggedIn(false);
    setReport(null);
    setLive(false);
    setUsername("");
    setPassword("");
    setLoadError(null);
  };

  return (
    <div className={standalone ? "admin-panel admin-panel--standalone" : "admin-panel"}>
      {!standalone && (
        <div className="admin-panel-header">
          <h2>Admin — Sales</h2>
        </div>
      )}

      {!loggedIn ? (
        <form className="admin-login" onSubmit={handleLogin}>
          <p className="admin-hint">Sign in to view live sales by category.</p>
          <label>
            Username
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {loginError && <p className="admin-error">{loginError}</p>}
          <button type="submit" className="btn btn-primary">
            Log in
          </button>
        </form>
      ) : (
        <>
          <div className="admin-toolbar">
            <div className="admin-period-tabs" role="tablist">
              {PERIODS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={period === p.id}
                  className={`tab ${period === p.id ? "active" : ""}`}
                  onClick={() => setPeriod(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="admin-toolbar-right">
              {live && (
                <span className="admin-live" title="Updates every 5 seconds">
                  <span className="admin-live-dot" /> Live
                </span>
              )}
              {lastUpdated && (
                <span className="admin-updated">
                  Updated {lastUpdated.toLocaleTimeString("en-IN")}
                </span>
              )}
              <button
                type="button"
                className="btn btn-ghost admin-logout"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          </div>

          {loading && <p className="admin-hint">Loading…</p>}
          {loadError && <p className="admin-error">{loadError}</p>}

          {report && (
            <div className="admin-report">
              <p className="admin-period-label">{report.period}</p>
              <div className="admin-summary">
                <div className="admin-stat">
                  <span className="admin-stat-label">Total sales</span>
                  <strong>{formatINR(report.totalRevenue)}</strong>
                </div>
                <div className="admin-stat">
                  <span className="admin-stat-label">Orders</span>
                  <strong>{report.totalOrders}</strong>
                </div>
                <div className="admin-stat">
                  <span className="admin-stat-label">Items sold</span>
                  <strong>{report.totalItems}</strong>
                </div>
              </div>

              <h3>Sales by category</h3>
              {report.categories.length === 0 ? (
                <p className="admin-hint">
                  No sales recorded for this period. Complete orders on the POS to see data here.
                </p>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Revenue</th>
                      <th>Qty</th>
                      <th>Orders</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.categories.map((row) => (
                      <tr key={row.category}>
                        <td>{row.category}</td>
                        <td>{formatINR(row.revenue)}</td>
                        <td>{row.quantity}</td>
                        <td>{row.orderCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** @deprecated Use openAdminWindow() — modal overlay removed */
export function AdminPanel({
  open,
  onClose,
  apiOnline,
}: {
  open: boolean;
  onClose: () => void;
  apiOnline: boolean;
}) {
  if (!open) return null;
  return (
    <div
      className="admin-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="admin-panel-wrap">
        <button type="button" className="admin-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <AdminPanelContent apiOnline={apiOnline} />
      </div>
    </div>
  );
}
