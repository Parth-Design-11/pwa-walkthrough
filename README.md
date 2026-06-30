# Consent Hub (Vue)

Standalone **Nuxt 3 + TypeScript PWA** rebuild of the Consent Hub app, intended for handoff to the engineering team.

> **New engineers:** start with **[`docs/HANDOFF.md`](./docs/HANDOFF.md)** — architecture, feature checklist, and QA guide. API details: [`docs/INTEGRATION.md`](./docs/INTEGRATION.md) + [`docs/openapi.yaml`](./docs/openapi.yaml). Full doc index: [`docs/README.md`](./docs/README.md).

> This repository is self-contained and can be shared / pushed to its own git remote independently of the original React project.

## Tech stack

- **Nuxt 3** (SPA, client-rendered) + **Vue 3** (`<script setup>`) + **TypeScript**
- **Nitro BFF** at `/api/*` proxies to `WALLET_API_BASE_URL` in real mode
- **Tailwind CSS** with the original design tokens (HSL CSS variables)
- **shadcn-vue**-style UI primitives (`src/components/ui/`)
- Path alias `@` → `src/`

## Getting started

Requires Node 20+ and **pnpm**.

```sh
pnpm install
pnpm dev         # http://localhost:4000
pnpm build       # Nuxt production build
pnpm preview     # preview the production build
pnpm type-check  # vue-tsc via Nuxt
```

The app opens on a **login gate** (`/login`). In mock mode use OTP **`123456`**. With `NUXT_PUBLIC_USE_MOCK=false`, the real Wallet API auth flow runs via the Nuxt BFF (`/api/*`) — debug OTP **`222222`** when API `APP_DEBUG=true`. The living style guide at **`http://localhost:4000/design`** is public (no login needed).

## Environment

Copy `.env.example` to `.env` and adjust:

| Variable | Default | Purpose |
|---|---|---|
| `NUXT_PUBLIC_USE_MOCK` | `true` | `true` = mock data; `false` = real API via BFF |
| `WALLET_API_BASE_URL` | _(empty)_ | Upstream Wallet API (server-only; used by `src/server/`) |

With no `.env` present, the app defaults to mock mode.

## Project structure

```text
docs/                  # Handoff, integration, deployment, API spec (see docs/README.md)
src/
├── app/               # router.options.ts (scroll behavior)
├── assets/logos/      # brand/operator logos
├── components/        # shared components (BottomNav, AsyncState, ConfirmDialog, …)
│   └── ui/            # shadcn-vue primitives (Button, Card, Badge, Skeleton)
├── composables/       # useAppAsyncData, useDndStatus, useNotifications, …
├── data/mockData.ts   # seed data for mock mode
├── lib/               # consentLogic, dndStatus, motionPresets, cn()
├── middleware/        # auth.global.ts (route guard)
├── pages/             # file-based routes (12 screens)
├── server/            # Nitro BFF — api/* proxies Wallet API
│   ├── api/           #   auth, entities, consent, dnd routes
│   └── utils/         #   walletClient, otpSession (HttpOnly cookie)
├── services/          # ← data layer (see docs/INTEGRATION.md)
│   ├── index.ts       #   ConsentApi interface + mock|real selector
│   ├── types.ts       #   single source of truth for all data shapes
│   ├── mockConfig.ts  #   query-param state/latency/failure simulation
│   ├── http.ts        #   fetch → /api, JWT, refresh cookie
│   ├── mappers.ts     #   OpenAPI DTO → UI types
│   ├── walletAuth.ts  #   bootstrap, OTP, me, operator, DND
│   ├── openapiTypes.ts
│   ├── mock/          #   mock implementation
│   └── real/          #   Wallet API adapter (via BFF)
├── stores/            # Pinia: auth, brand, enterprises
├── app.vue            # root shell (NuxtPage, BottomNav, Toaster)
└── style.css          # design tokens (CSS variables) + base styles
nuxt.config.ts         # Nuxt + PWA + runtimeConfig
```

## Connecting real APIs

See **[`docs/INTEGRATION.md`](./docs/INTEGRATION.md)** and **[`docs/HANDOFF.md`](./docs/HANDOFF.md)**. The Wallet API adapter lives in `src/services/real/index.ts`; real mode calls the Nuxt BFF at `/api/*` (see `src/server/`). Set `NUXT_PUBLIC_USE_MOCK=false` and `WALLET_API_BASE_URL`. Notifications and complaints still need backend endpoints — the real adapter returns empty stubs until then.

## Mock data & state simulation

Every screen reads from a single data layer (`src/services/`) — screens never import mock data directly. The layer switches between mock and real implementations via `NUXT_PUBLIC_USE_MOCK` (default `true`; see `.env.example`).

In mock mode you can force any state from the URL (no rebuild) to verify error/edge-case handling:

| Query param | Effect |
|---|---|
| `?mockState=loading` | Perpetual loading (verify skeletons) |
| `?mockState=error` | Request rejects (verify error UI + Retry) |
| `?mockState=empty` | Empty result (verify empty state) |
| `?mockLatency=3000` | Add 3s delay (verify spinners) |
| `?mockFailRate=0.5` | 50% of calls fail randomly |
| `?mockDnd=NotInDnd` | Simulate DND status (`FullDnd`, `Promo`, `PartialDnd`, `NotInDnd`); `NotInDnd` hides pending / new-request UI |

Try it: `http://localhost:4000/notifications?mockState=error`

**QA states gallery:** `http://localhost:4000/__states` shows every data state (loading / error / empty / loaded) plus one-click links to force states on real screens and an edge-case checklist. Available in mock mode only.

## Design system documentation

See the [`design/`](./design) folder: token reference, brand themes, component inventory, and a machine-readable `tokens.json` for Figma / Style Dictionary sync. The `/design` route is the always-accurate visual reference (renders from the real components).

For a coding quick-reference of every page and component, see **[`docs/UI_REFERENCE.md`](./docs/UI_REFERENCE.md)**.

## Migration status (by milestone)

- [x] **M1 — Foundations**: project scaffold, design tokens, Tailwind, base UI primitives (Button, Card, Badge), brand theming, showcase page.
- [x] **M2 — Mock data layer + error/edge-case simulation + first data-driven screen** (Notifications). See "Mock data & state simulation" below.
- [x] **M3 — Home + Wallet + bottom nav** (3 tabs, Assistant removed). Pinia stores for brand + shared consent data.
- [x] **M4 — Enterprise Detail + consent mutations** (grant/revoke/update channels, bulk actions) with optimistic updates + success/error toasts.
- [x] **M5 — Remaining screens**: Login (OTP gate), Profile (edit + language + settings), Activity, Complaint, Complaint History, NotFound. Auth store + route guard.
- [x] **M6 — `/__states` QA gallery + PWA + polish**. Installable PWA (manifest + service worker); mock-only states gallery at `/__states`.
- [x] **M7 — Handoff hardening**: README, [`docs/HANDOFF.md`](./docs/HANDOFF.md), [`docs/INTEGRATION.md`](./docs/INTEGRATION.md), `docs/openapi.yaml`, `type-check`, green build.

See [`docs/HANDOFF.md`](./docs/HANDOFF.md) for the full feature checklist, [`docs/INTEGRATION.md`](./docs/INTEGRATION.md) for the API contract, [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) for production deploy, [`docs/CONTRIBUTING.md`](./docs/CONTRIBUTING.md) for how to add features, and [`docs/POLISH_BACKLOG.md`](./docs/POLISH_BACKLOG.md) for deferred items.

## Design tokens

All colors are semantic CSS variables defined in `src/style.css` and mapped in `tailwind.config.ts`. Per-operator brand themes (`generic`, `jio`, `airtel`, `vi`) are toggled via the `data-brand` attribute on `<html>`.
