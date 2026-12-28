import { useEffect, useRef, useState } from "react";
import { useConfig } from "@/contexts/ConfigContext";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Synchronises the addon configuration with the logged-in user's account.
 * - On login: loads the settings saved on the server and applies them.
 * - While logged in: debounces changes and saves them to the server.
 */
export function SettingsSync() {
  const { user, token, initializing, authFetch } = useAuth();
  const { applyConfig, getConfigSnapshot } = useConfig();
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  const applyConfigRef = useRef(applyConfig);
  applyConfigRef.current = applyConfig;

  const snapshot = JSON.stringify(getConfigSnapshot());
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  const lastSyncedRef = useRef<string | null>(null);

  useEffect(() => {
    if (initializing) return;

    if (!user || !token) {
      setLoadedFor(null);
      lastSyncedRef.current = null;
      return;
    }

    let cancelled = false;
    setLoadedFor(null);

    (async () => {
      try {
        const response = await authFetch("/api/config");
        if (!response.ok) throw new Error(`Failed to load settings (${response.status})`);
        const data = await response.json();

        if (cancelled) return;

        if (data && data.config && typeof data.config === "object") {
          // Compute the expected snapshot after applying the server config so the
          // resulting state change doesn't immediately trigger a save.
          const current = JSON.parse(snapshotRef.current);
          lastSyncedRef.current = JSON.stringify({ ...current, ...data.config });
          applyConfigRef.current(data.config);
        } else {
          lastSyncedRef.current = snapshotRef.current;
        }
      } catch (error) {
        console.error("Error loading settings from account:", error);
        lastSyncedRef.current = snapshotRef.current;
      } finally {
        if (!cancelled) setLoadedFor(user.username);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, token, initializing, authFetch]);

  useEffect(() => {
    if (initializing || !user || !token || loadedFor !== user.username) return;
    if (snapshot === lastSyncedRef.current) return;

    const timer = setTimeout(async () => {
      try {
        const response = await authFetch("/api/config", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ config: JSON.parse(snapshot) }),
        });
        if (!response.ok) {
          throw new Error(`Failed to save settings (${response.status})`);
        }
        lastSyncedRef.current = snapshot;
      } catch (error) {
        console.error("Error saving settings to account:", error);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [snapshot, user, token, initializing, loadedFor, authFetch]);

  return null;
}

export default SettingsSync;
