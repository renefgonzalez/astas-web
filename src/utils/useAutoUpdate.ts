import { useEffect } from 'react';

const CHECK_INTERVAL_MS = 90_000;
const MIN_THROTTLE_MS = 15_000;

/**
 * Consulta /version.json periódicamente y al volver a la pestaña.
 * Si detecta una versión nueva publicada, recarga la página automáticamente.
 */
export function useAutoUpdate(): void {
  useEffect(() => {
    let currentVersion: string | null = null;
    let lastCheck = 0;

    async function checkVersion(force = false) {
      const now = Date.now();
      if (!force && now - lastCheck < MIN_THROTTLE_MS) return;
      lastCheck = now;

      try {
        const res = await fetch(`/version.json?t=${now}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: string };
        const nextVersion = String(data?.version || '').trim();
        if (!nextVersion) return;

        if (!currentVersion) {
          currentVersion = nextVersion;
          return;
        }
        if (nextVersion !== currentVersion) {
          currentVersion = nextVersion;
          window.location.reload();
        }
      } catch {
        // Sin conexión o archivo no disponible: reintenta en el siguiente ciclo
      }
    }

    void checkVersion(true);
    const timer = window.setInterval(() => void checkVersion(false), CHECK_INTERVAL_MS);

    const onVisible = () => {
      if (document.visibilityState === 'visible') void checkVersion(false);
    };
    const onFocus = () => void checkVersion(false);

    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onFocus);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onFocus);
    };
  }, []);
}
