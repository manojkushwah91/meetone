# Meet One — Frontend

React + TypeScript SPA for Meet One: authentication, companion discovery, booking flow, dashboard, wallet, and session chat (against the Spring Boot API).

For **architecture, env vars, and deployment**, see the root [**README.md**](../README.md).

---

## Stack

- **React** + **TypeScript**, **Vite**
- **React Router**, **Axios** (shared client in `src/services/api.ts`)
- **Tailwind CSS**, Radix UI–based components

---

## Run locally

**Prerequisites:** Node.js **20+**, npm.

```bash
cd frontend
npm ci
npm run dev
```

The dev server runs at `http://localhost:5173` and proxies `/api` to the backend (default `http://localhost:8081`). Override the proxy target if needed:

```bash
VITE_DEV_PROXY_TARGET=http://localhost:8081 npm run dev
```

---

## Build for production

Set the API base URL your deployed SPA should call. Use the **full API root including `/api`** (or the origin only; see normalization in `src/lib/apiBaseUrl.ts`):

```bash
VITE_API_BASE_URL=https://your-api.example.com/api npm run build
```

Output is written to `dist/`.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | ESLint |
| `npm run test` | Vitest (CI mode) |

---

## CI

Workflow: `.github/workflows/frontend-ci.yml` (`npm ci`, lint, test, build).
