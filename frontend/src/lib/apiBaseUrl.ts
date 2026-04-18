/**
 * Resolves the axios `baseURL` for all API calls.
 *
 * - Dev: use `VITE_API_BASE_URL=/api` so Vite proxies to Spring (see `vite.config.ts`).
 * - Prod (Vercel): set `VITE_API_BASE_URL` to your Render API root **including** `/api`, e.g.
 *   `https://meetone-api.onrender.com/api`
 * - If you only set the host (e.g. `https://meetone-api.onrender.com`), `/api` is appended automatically.
 */
export function normalizeApiBaseUrl(raw: string | undefined): string {
  const fallback = "/api";
  if (raw === undefined || raw === null) {
    return fallback;
  }

  let base = String(raw).trim();
  if (base === "") {
    return fallback;
  }

  // Strip trailing slashes (except we will re-append /api when needed)
  base = base.replace(/\/+$/, "");

  // If someone accidentally configures a deeper path (e.g. .../api/sessions),
  // normalize to the API root to avoid double-pathing like /api/sessions/sessions/user.
  base = base.replace(/\/api\/.+$/i, "/api");

  if (/^https?:\/\//i.test(base)) {
    if (base.endsWith("/api")) {
      return base;
    }
    return `${base}/api`;
  }

  // Relative path e.g. /api
  if (base.startsWith("/")) {
    return base || fallback;
  }

  return fallback;
}
