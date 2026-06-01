import { useEffect, useRef } from "react";
import { clearAdminToken, touchAdminSession } from "../api/admin";

const INACTIVITY_MS = 5 * 60 * 1000;

export function useInactivityLogout(
  enabled: boolean,
  onTimeout: () => void
): void {
  const timerRef = useRef<number | null>(null);
  const onTimeoutRef = useRef(onTimeout);
  onTimeoutRef.current = onTimeout;

  useEffect(() => {
    if (!enabled) return;

    let touchTimer: number | null = null;
    const scheduleTouch = () => {
      if (touchTimer !== null) window.clearTimeout(touchTimer);
      touchTimer = window.setTimeout(() => {
        touchAdminSession();
      }, 500);
    };

    const reset = () => {
      scheduleTouch();
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        clearAdminToken();
        onTimeoutRef.current();
      }, INACTIVITY_MS);
    };

    const events = ["mousedown", "keydown", "touchstart", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (touchTimer !== null) window.clearTimeout(touchTimer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [enabled]);
}
