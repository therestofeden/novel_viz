import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useRegisterSW } from "virtual:pwa-register/react";
import { toast } from "sonner";

/**
 * Service-worker updates (performance review 2026-12-20).
 *
 * Before: registerType "autoUpdate" with nothing listening. A new worker took
 * over silently, but the page kept running the old build until a *second*
 * reload, and cleanupOutdatedCaches could delete chunks that the old tab
 * still needed (the stale-chunk failures chunkReload.ts patches over).
 *
 * Now ("prompt"): the new worker waits.
 * - We check for updates every hour and whenever the tab becomes visible.
 * - When one is ready, a toast offers "Refresh".
 * - If the reader ignores it, the update applies on their next route change
 *   (a navigation, so no in-page work is lost).
 */
const CHECK_EVERY_MS = 60 * 60 * 1000;

export function UpdatePrompt() {
  const location = useLocation();
  const firstPath = useRef(location.pathname);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      const check = () => {
        if (document.visibilityState === "visible" && navigator.onLine) void registration.update().catch(() => {});
      };
      setInterval(check, CHECK_EVERY_MS);
      document.addEventListener("visibilitychange", check);
    },
  });

  useEffect(() => {
    if (!needRefresh) return;
    toast("A new version of NovelViz is ready", {
      id: "sw-update",
      duration: Infinity,
      action: { label: "Refresh", onClick: () => void updateServiceWorker(true) },
    });
  }, [needRefresh, updateServiceWorker]);

  // Ignored the toast? Apply it on the next navigation instead.
  useEffect(() => {
    if (needRefresh && location.pathname !== firstPath.current) void updateServiceWorker(true);
    firstPath.current = location.pathname;
  }, [location.pathname, needRefresh, updateServiceWorker]);

  return null;
}

export default UpdatePrompt;
