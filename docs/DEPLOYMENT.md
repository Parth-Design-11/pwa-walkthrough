# Deployment Guide — Consent Wallet (Nuxt 3)

This app is a **Nuxt 3 SPA with a Nitro BFF**. Production requires a **Node.js server** (not static-only hosting) because `/api/*` proxies to `WALLET_API_BASE_URL`.

---

## Prerequisites

| Requirement | Notes |
|---|---|
| Node.js | **20+** (matches `engines` in CI) |
| pnpm | `pnpm install --frozen-lockfile` for reproducible installs |
| Wallet API | Reachable from the server network (not the browser) |

---

## Environment variables

Copy `.env.example` → `.env` locally. In production, inject via your platform (Kubernetes secrets, Railway, etc.).

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `NUXT_PUBLIC_USE_MOCK` | No | `true` | `false` = real API via BFF |
| `WALLET_API_BASE_URL` | Yes (real mode) | — | Upstream Wallet API origin, no trailing slash |
| `NITRO_PORT` / `PORT` | No | `3000` | Nitro listen port in production |
| `NITRO_HOST` | No | `0.0.0.0` | Bind address |

**Never** expose `WALLET_API_BASE_URL` as a `NUXT_PUBLIC_*` variable — it stays server-only.

---

## Build

```bash
pnpm install --frozen-lockfile
pnpm build
```

Outputs:

| Path | Contents |
|---|---|
| `.output/public/` | Client assets (JS, CSS, PWA SW, manifest) |
| `.output/server/` | Nitro server entry |

Verify locally before deploy:

```bash
pnpm type-check
node .output/server/index.mjs
# open http://localhost:3000
```

Or:

```bash
pnpm preview   # port 4000 in dev config; production uses Nitro default 3000
```

---

## Run (production)

```bash
NODE_ENV=production \
NUXT_PUBLIC_USE_MOCK=false \
WALLET_API_BASE_URL=https://wallet-api.your-domain.com \
PORT=3000 \
node .output/server/index.mjs
```

Health check: `GET /` returns 200. BFF smoke: `GET /api/auth/bootstrap` (with valid tap/code if required).

---

## Docker (recommended)

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml .npmrc ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV NITRO_HOST=0.0.0.0
ENV PORT=3000
COPY --from=build /app/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
```

Build & run:

```bash
docker build -t consent-wallet .
docker run -p 3000:3000 \
  -e NUXT_PUBLIC_USE_MOCK=false \
  -e WALLET_API_BASE_URL=https://wallet-api.example.com \
  consent-wallet
```

---

## Hosting options

| Platform | Fit | Notes |
|---|---|---|
| **Kubernetes / ECS / VM + Node** | Best | Full BFF + PWA; set env + ingress |
| **Railway / Render / Fly.io** | Good | Single Node service, attach env vars |
| **Vercel / Netlify static** | Not suitable alone | No Nitro BFF unless using their serverless adapters |
| **Nginx reverse proxy** | Recommended front | TLS termination, cache static assets |

### Nginx example (TLS + proxy)

```nginx
server {
  listen 443 ssl;
  server_name wallet.example.com;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

---

## PWA / service worker

- Configured via `@vite-pwa/nuxt` in `nuxt.config.ts`
- SW registers on production build only (not dev)
- Requires **HTTPS** in production for install prompt (except localhost)
- After deploy, verify: Application → Service Workers in DevTools

---

## CI/CD checklist

```yaml
# Example GitHub Actions steps
- run: corepack enable
- run: pnpm install --frozen-lockfile
- run: pnpm type-check
- run: pnpm build
- run: docker build -t consent-wallet:${{ github.sha }} .
- run: docker push ...
- deploy: update K8s deployment with new image + env
```

Pre-release QA (mock):

1. Login OTP `123456`, all 12 routes load
2. `/__states` gallery (mock only)
3. Wallet filters, enterprise detail mutations
4. Logout → auth redirect

Pre-release QA (staging API):

1. Set `NUXT_PUBLIC_USE_MOCK=false` + staging `WALLET_API_BASE_URL`
2. Bootstrap → OTP → session restore on reload
3. Entities, consent manage, DND `NotInDnd` hides pending UI

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `#app-manifest` errors in dev | Stale `.nuxt` cache | `pnpm clean && pnpm dev` |
| Tailwind `ease-[cubic-bezier…]` warn | Old build cache | Same as above; source uses `ease-bounce-out` |
| BFF 500 on `/api/*` | Missing `WALLET_API_BASE_URL` | Set env on server |
| Login works but data empty | Mock still on | `NUXT_PUBLIC_USE_MOCK=false` |
| PWA not installing | No HTTPS / SW not built | Use production build + TLS |

---

## Scripts reference

| Command | Purpose |
|---|---|
| `pnpm dev` | Dev on **http://localhost:4000** |
| `pnpm build` | Production build |
| `pnpm preview` | Preview production build |
| `pnpm type-check` | TypeScript validation |
| `pnpm clean` | Clear `.nuxt` + Vite cache |

See also: [`HANDOFF.md`](./HANDOFF.md), [`INTEGRATION.md`](./INTEGRATION.md).
