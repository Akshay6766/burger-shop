export const ADMIN_HASH = "#/admin";

let adminWindow: Window | null = null;

export function openAdminWindow(): void {
  const url = `${window.location.origin}${window.location.pathname}${ADMIN_HASH}`;
  if (adminWindow && !adminWindow.closed) {
    adminWindow.focus();
    return;
  }
  adminWindow = window.open(
    url,
    "burger-shop-admin",
    "width=1000,height=800,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes"
  );
  if (!adminWindow) {
    window.alert("Allow pop-ups for this site to open the admin window.");
  }
}

export function isAdminRoute(): boolean {
  return window.location.hash === ADMIN_HASH;
}
