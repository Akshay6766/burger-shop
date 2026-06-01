import { useCallback, useEffect, useState } from "react";
import { checkHealth } from "./api/client";
import { AdminPanelContent } from "./components/AdminPanel";

export default function AdminApp() {
  const [apiOnline, setApiOnline] = useState(true);

  const refreshHealth = useCallback(() => {
    checkHealth().then(setApiOnline);
  }, []);

  useEffect(() => {
    refreshHealth();
    const id = window.setInterval(refreshHealth, 15000);
    return () => window.clearInterval(id);
  }, [refreshHealth]);

  return (
    <div className="admin-window-page">
      <header className="admin-window-header">
        <h1>Burger House — Admin</h1>
        <p className="admin-window-sub">
          Live sales dashboard · session ends after 5 minutes with no activity
        </p>
      </header>
      <main className="admin-window-main">
        <AdminPanelContent standalone apiOnline={apiOnline} />
      </main>
    </div>
  );
}
