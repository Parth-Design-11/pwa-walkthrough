# API Integration Guide

For the engineering team wiring this Vue frontend to the Wallet API (`openapi.yaml`).

> **Onboarding:** see [`HANDOFF.md`](./HANDOFF.md) for architecture, feature checklist, and QA flows.

## TL;DR

1. Every screen reads/writes through **`src/services/`**.
2. UI contract: `ConsentApi` in [`src/services/index.ts`](src/services/index.ts), types in [`src/services/types.ts`](src/services/types.ts).
3. Auth (bootstrap, JWT, refresh cookie): [`src/services/walletAuth.ts`](src/services/walletAuth.ts) + [`src/stores/auth.ts`](src/stores/auth.ts).
4. Real adapter: [`src/services/real/index.ts`](src/services/real/index.ts) maps OpenAPI responses → UI types via [`src/services/mappers.ts`](src/services/mappers.ts).
5. **Real mode:** browser calls **`/api/*`** (Nuxt BFF in `src/server/`); Nitro proxies to `WALLET_API_BASE_URL` (server-only). Set `NUXT_PUBLIC_USE_MOCK=false` and `WALLET_API_BASE_URL=<base>` in `.env`.

```text
pages / stores / composables
        │  api + walletAuth + types
        ▼
services/index.ts     ConsentApi selector (mock | real)
services/walletAuth.ts  bootstrap, OTP, JWT, /auth/me, operator, DND
services/http.ts        fetch → /api (BFF) + envelope unwrap + refresh-on-401
services/mappers.ts     OpenAPI DTO → Enterprise / Activity / …
        ├─ mock/index.ts
        └─ real/index.ts  (paths under /api/*)
                │
                ▼
        src/server/api/*    Nitro BFF → Wallet API (WALLET_API_BASE_URL)
```

## Environment

| Variable | Default | Purpose |
|---|---|---|
| `NUXT_PUBLIC_USE_MOCK` | `true` | Mock data vs real Wallet API (via BFF) |
| `WALLET_API_BASE_URL` | _(empty)_ | Upstream API origin (no trailing slash), server-only, e.g. `https://api.example.com` |

Mock mode never hits the BFF — all data stays client-side in `src/services/mock/`.

## BFF (`src/server/`)

| BFF route | Upstream | Notes |
|---|---|---|
| `GET /api/auth/bootstrap` | `GET /auth/bootstrap` | Forwards query (`tap`, `code`); stores `otp_flow_token` in HttpOnly cookie |
| `POST /api/auth/send-otp` | `POST /auth/send-otp` | Injects `otp_flow_token` from cookie; body: `{ mobile }` |
| `POST /api/auth/verify-otp` | `POST /auth/verify-otp` | Clears OTP cookie on success |
| `POST /api/auth/refresh` | `POST /auth/refresh` | Forwards refresh cookie |
| `GET /api/auth/me` | `GET /auth/me` | Forwards `Authorization` |
| `POST /api/auth/logout` | `POST /auth/logout` | |
| `GET /api/entities` | `GET /entities` | |
| `GET /api/operator` | `GET /operator` | |
| `GET /api/consent/details` | `GET /consent/details` | |
| `GET /api/consent/history` | `GET /consent/history` | |
| `POST /api/consent/manage` | `POST /consent/manage` | |
| `GET /api/consent/revoke-reasons` | `GET /consent/revoke-reasons` | |
| `GET /api/consent/count` | `GET /consent/count` | Subscriber consent totals for Home stats |
| `GET /api/consent/categories` | `GET /consent/categories` | Industry categories for Wallet filters |
| `POST /api/dnd/status` | `POST /dnd/status` | |

The browser never sees `WALLET_API_BASE_URL` or the bootstrap `otp_flow_token`.

## Auth flow (OpenAPI)

| Step | Endpoint | Frontend |
|---|---|---|
| 1 | `GET /auth/bootstrap?tap=&code=` | `walletAuth.bootstrap()` on login mount (via BFF) |
| 2 | `POST /auth/send-otp` | `api.sendOtp({ phone })` (BFF adds `otp_flow_token` cookie) |
| 3 | `POST /auth/verify-otp` | `api.verifyOtp({ phone, otp })` → stores JWT |
| 4 | `POST /auth/refresh` | Automatic on 401 via `http.ts` (HttpOnly cookie) |
| 5 | `GET /auth/me` | `walletAuth.me()` on session restore / after login |
| 6 | `POST /auth/logout` | `auth.logout()` |

Debug OTP when API runs with `APP_DEBUG=true`: **`222222`**.

## ConsentApi → OpenAPI mapping

| `ConsentApi` method | OpenAPI | Notes |
|---|---|---|
| `getEnterprises()` | `GET /entities` + `GET /consent/details?entity_id=` per entity | Paginates entities internally; maps to `Enterprise[]` |
| `getLobConsentDetail(lobId)` | `GET /consent/history?consent_id=` | Resolves `consentId` from cached enterprises |
| `getActivity()` | `GET /consent/history?limit=200` | Maps `update_status` / `update_channel` → activity labels |
| `getRevokeReasons()` | `GET /consent/revoke-reasons` | Used by revoke dialogs |
| `setLobConsent({ lobId, enabled, channels?, reasonId? })` | `POST /consent/manage` | Grant: `update_status` active (+ optional `update_channel`); revoke: `update_status` revoke + `reason_id` |
| `updateLobChannels(lobId, channels)` | `POST /consent/manage` | `action: update_channel`, `channel: sms\|voice\|both` |
| `revokeBrand(brandId, reasonId?)` | N × `POST /consent/manage` | One call per active LOB `consent_id` |
| `setEnterpriseConsent(id, enabled, reasonId?)` | N × `POST /consent/manage` | Bulk opt-in/out per LOB |
| `getConsentCounts()` | `GET /consent/count` | Home stats (`useConsentCounts`); falls back to enterprise aggregation on error |
| `getConsentCategories()` | `GET /consent/categories` | Wallet industry filter (`useConsentCategories`) |
| `getNotifications()` | _(none)_ | Returns `[]` in real mode — UI shows empty-unavailable copy |
| `getComplaints()` | _(none)_ | Returns `[]` in real mode — UI shows empty-unavailable copy |
| `submitComplaint()` | _(none)_ | Mock only; real mode throws `FeatureUnavailableError` |

## Other integrated endpoints

| Feature | Endpoint | Frontend |
|---|---|---|
| Operator theme | `GET /operator` | `brandStore.applyFromOperator()` after login |
| Bootstrap brand | `GET /auth/bootstrap` `brand` | `brandStore.applyBootstrapTheme()` |
| DND lookup | `POST /dnd/status` | `useDndStatus()` — drives pending/new-request visibility only (no DND card in UI) |

When `dnd_type` is **4** and `dnd_status` is **`NotInDnd`** (per OpenAPI), the UI hides all “new request” / pending consent surfaces: Home stats tile, “Review New Requests” quick action, Wallet pending filter, and pending rows in the list. Other DND types (`FullDnd`, `Promo`, `PartialDnd`) keep pending UX unchanged.

Mock QA: `?mockDnd=NotInDnd` (or `FullDnd`, `Promo`, `PartialDnd`) simulates `DndStatusData` without a live API.

## Domain mapping highlights

- **`pe_id`** → `Enterprise.id`; **`lob_id`** → `LOB.id`; **`consent_id` (chash)** → `LOB.consentId` (required for writes).
- Channels: API `1=SMS`, `2=Voice` only; Push/Email are mock-only.
- Status: API `0=Pending`, `1=Active`, `2=Revoked`; no `expiring` from API.
- Revoke requires **`reason_id`** from `getRevokeReasons()`, not free text.

## Response envelope

All successful JSON responses use `{ success: true, data: … }`. Errors: `{ success: false, error: "…" }`. Handled in [`src/services/http.ts`](src/services/http.ts) on the client and [`src/server/utils/walletClient.ts`](src/server/utils/walletClient.ts) on the BFF.

## Real-mode empty / unavailable UI

| Screen | Real-mode behavior |
|---|---|
| Notifications | AsyncState: “No notifications yet” / not available |
| Complaint (submit) | Form hidden; AsyncState unavailable (no fake IDs) |
| Complaint history | AsyncState: complaints not available yet |
| Profile | Phone from `/auth/me` `mobile_masked`; name/email/language/notifications prefs mock-only |

## Screen → endpoint QA checklist

| Screen | Endpoints exercised |
|---|---|
| Login | `/auth/bootstrap`, `/auth/send-otp`, `/auth/verify-otp` |
| Home | `/consent/count`, `/entities`, `/consent/details`, `/dnd/status` |
| Wallet | `/entities`, `/consent/details`, `/consent/categories`, `/dnd/status` |
| Enterprise detail | `/consent/manage`, `/consent/revoke-reasons`, `/consent/history` |
| Activity | `/consent/history` |
| LOB detail sheet | `/consent/history`, `/consent/details` |
| Profile | `/auth/me` (phone only) |

## Not in OpenAPI (deferred)

- Notifications list, complaints list/submit, profile persistence, WebAuthn, onboarding explainer — see `POLISH_BACKLOG.md`.

## Verification

```bash
pnpm type-check && pnpm build
```

With `NUXT_PUBLIC_USE_MOCK=false` and a running Wallet API (reachable from Nitro via `WALLET_API_BASE_URL`):

1. Login: bootstrap → send OTP → verify → session restore on reload
2. Home stats match `/consent/count`; Wallet filters use `/consent/categories` (no `expiring` tab)
3. Grant / revoke LOB, channels, bulk brand/entity actions (`consent_id` + `reason_id`)
4. Activity + LOB detail from `/consent/history` (timeline subtitles from API labels)
5. DND `NotInDnd` hides pending / new-request UI (no visible DND card)
6. Notifications / complaints / profile show empty-unavailable (no fake data)
7. Operator / tap brand theme applied

Mock QA: `?mockState=loading|error|empty` (mock mode only).
