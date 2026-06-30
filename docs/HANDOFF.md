# Engineering Handoff — Consent Wallet (Vue)

**Repo:** `consent-hub-vue` · **Remote:** `pwa-demo` → `https://github.com/Parth-Design-11/pwa-demo.git` · **Branch:** `main`

This document is the **start here** guide for engineers joining the project. It summarizes what is built, how the code is organized, and what still needs backend work.

---

## 1. Executive summary

Consent Wallet is a **Nuxt 3 + TypeScript PWA** that lets subscribers manage marketing consent (opt-in / opt-out, channels, bulk actions) across enterprises and brands.

| Area | Status |
|---|---|
| UI screens (Home, Wallet, Enterprise Detail, Login, Profile, Activity, Complaints, Notifications) | ✅ Complete |
| Mock data layer + URL state simulation | ✅ Complete |
| Wallet API integration (`openapi.yaml`) — auth, entities, consents, manage, history, revoke reasons, operator, DND | ✅ Wired in `services/real/` |
| Notifications / complaints APIs | ⏳ UI exists; real adapter returns `[]` / client-only submit |
| Profile persistence | ⏳ Local-only (see `POLISH_BACKLOG.md` P15) |
| ESLint / CI | ⏳ Not configured (`vue-tsc` only) |

**Build verification (run before release):**

```bash
pnpm install
pnpm type-check && pnpm build
```

Both pass on `main` as of handoff.

---

## 2. Quick start

### Mock mode (default — no backend)

```bash
cp .env.example .env   # NUXT_PUBLIC_USE_MOCK=true
pnpm install
pnpm dev            # http://localhost:4000
```

| Item | Value |
|---|---|
| Login OTP | `123456` |
| Deep-link phone | `/login?phone=9876543210` (confirm view + “Change number”) |
| QA gallery | `/__states` (mock only) |
| Force UI states | `?mockState=loading\|error\|empty` |
| Simulate DND | `?mockDnd=NotInDnd\|FullDnd\|Promo\|PartialDnd` |

### Real API mode

```env
NUXT_PUBLIC_USE_MOCK=false
WALLET_API_BASE_URL=https://your-wallet-api-host
```

The browser calls `/api/*`; Nitro proxies to `WALLET_API_BASE_URL`. No CORS configuration is required for the Wallet API origin in the browser — only Nitro needs network access to the upstream API.

| Item | Value |
|---|---|
| Debug OTP (API `APP_DEBUG=true`) | `222222` |
| Contract | [`openapi.yaml`](./openapi.yaml) |
| Mapping guide | [`INTEGRATION.md`](./INTEGRATION.md) |

---

## 3. Architecture (read this first)

Screens **never** import `src/data/mockData.ts`. All data flows through the service layer.

```text
┌─────────────────────────────────────────────────────────────┐
│  pages/          File-based routes (Nuxt); AsyncState       │
│  components/     Shared UI (ConfirmDialog, BottomNav, …)    │
├─────────────────────────────────────────────────────────────┤
│  composables/    useActivity, useDndStatus, useAppAsyncData │
│  stores/         Pinia: auth, brand, enterprises            │
├─────────────────────────────────────────────────────────────┤
│  services/index.ts     ConsentApi interface + api selector  │
│       ├─ mock/index.ts     simulateRequest + mockData      │
│       └─ real/index.ts     OpenAPI adapter → /api/*       │
│  services/walletAuth.ts    Bootstrap, OTP, JWT, me, DND    │
│  services/http.ts          fetch /api, envelope, refresh   │
│  services/mappers.ts       OpenAPI DTO → UI types            │
│  services/types.ts         ★ Single source of truth types   │
│  services/openapiTypes.ts  Raw API shapes from OpenAPI      │
├─────────────────────────────────────────────────────────────┤
│  server/api/*          Nitro BFF → WALLET_API_BASE_URL      │
│  server/utils/         walletClient, otpSession (HttpOnly)  │
└─────────────────────────────────────────────────────────────┘
```

**Selector** (`src/services/index.ts`):

```ts
export const api: ConsentApi = USE_MOCK ? mockApi : realApi;
```

`USE_MOCK` comes from `NUXT_PUBLIC_USE_MOCK !== "false"` in `src/services/mockConfig.ts`.

### Golden rules

1. **One type per entity** — only in `src/services/types.ts`.
2. **UI must not branch on `NUXT_PUBLIC_USE_MOCK`** — mock and real both implement `ConsentApi` (exception: DND mock uses `?mockDnd=` inside the composable, not in pages).
3. **Writes** — optimistic update in store → `api.*` → revert on reject → toast (`vue-sonner`).
4. **Styling** — semantic tokens (`bg-primary`, `text-muted-foreground`); brand via `useBrandStore()` / `data-brand`.

Full contributor guide: [`CONTRIBUTING.md`](./CONTRIBUTING.md).

---

## 4. Routes & screens

| Path | Page | Auth | Data source |
|---|---|---|---|
| `/login` | Login (OTP) | Public | `api.sendOtp` / `api.verifyOtp`, `walletAuth.bootstrap` |
| `/` | Home | Required | `enterprises` store, `useDndStatus`, notifications |
| `/wallet` | Wallet list + filters | Required | `enterprises` store, `useDndStatus` |
| `/enterprise/:id` | Enterprise detail | Required | Store + `getLobConsentDetail`, mutations |
| `/notifications` | Notifications | Required | `getNotifications` |
| `/activity` | Consent history | Required | `getActivity` |
| `/complaint` | Raise complaint | Required | Client-only submit (P16) |
| `/complaint-history` | Complaint list | Required | `getComplaints` |
| `/profile` | Profile & settings | Required | Local state (P15) |
| `/design` | Design system | Public | Live components |
| `/__states` | QA gallery | Public, mock only | Redirects to home in real mode |

**Navigation:** 3-tab bottom nav — **Home · Wallet · Profile** (Assistant tab intentionally removed).

Router + auth guard: `src/middleware/auth.global.ts`.

---

## 5. What is implemented (feature checklist)

### Auth (`walletAuth.ts` + `stores/auth.ts` + `pages/login.vue`)

- [x] Bootstrap (`GET /auth/bootstrap`) — tap/code, brand theme from response
- [x] Send OTP / verify OTP → JWT in memory (`tokenStore.ts`)
- [x] Refresh on 401 via HttpOnly cookie (`http.ts`)
- [x] Session restore (`GET /auth/me`) on reload
- [x] Logout
- [x] Phone prefilled from `?phone=` with confirm + “Change number” UX

### Consent data (`real/index.ts` + `mappers.ts` + `stores/enterprises.ts`)

- [x] List enterprises (`GET /entities` paginated + `GET /consent/details` per entity)
- [x] LOB detail history (`GET /consent/history?consent_id=`)
- [x] Activity feed (`GET /consent/history?limit=200`)
- [x] Revoke reasons (`GET /consent/revoke-reasons`) — `ConfirmDialog` uses `reasonId`
- [x] Grant / revoke LOB (`POST /consent/manage`)
- [x] Update channels (`update_channel` — `sms` | `voice` | `both` → UI `SMS` | `Calls` | `Both`)
- [x] Bulk brand / enterprise opt-in/out
- [x] Optimistic updates with rollback on API failure

### Branding (`stores/brand.ts`)

- [x] Operator theme from `GET /operator` after login (real mode)
- [x] Bootstrap brand from auth bootstrap
- [x] Mock-only: tap logo on Home cycles brand (`canCycleBrand`)

### DND (`useDndStatus.ts` + `lib/dndStatus.ts`)

- [x] `POST /dnd/status` fetched once (shared singleton)
- [x] When `dnd_type === 4` and `dnd_status === "NotInDnd"` (OpenAPI): **hide all pending / “new request” UI**
  - Home: “New Requests” stat, “Review New Requests” quick action
  - Wallet: Pending filter chip, pending rows in list
- [x] **No visible DND status card** on Home (lookup is background-only)
- [x] Mock: `?mockDnd=NotInDnd` etc.

### UI polish

- [x] `@vueuse/motion` on Home, Wallet, Activity, Enterprise Detail, Login
- [x] Home carousel auto-scroll (`useAutoScrollCarousel`) — cards **300px** fixed width
- [x] Wallet filters in `BottomSheet` (Apply / Clear all)
- [x] PWA manifest + service worker (`vite-plugin-pwa`)

### Not wired to backend yet

| Feature | Current behavior | Backlog |
|---|---|---|
| Notifications list | Mock data; real returns `[]` | New OpenAPI endpoint needed |
| Complaints list + submit | Mock / fake client ID | P16 — `submitComplaint()` |
| Profile name, email, prefs | `localStorage` only | P15 |
| WebAuthn / passkeys | Not started | OpenAPI has schemas only |

---

## 6. Key files (where to look)

| Question | File(s) |
|---|---|
| What shapes does the UI expect? | `src/services/types.ts` |
| What must the backend implement? | `openapi.yaml`, `INTEGRATION.md` |
| How are API responses mapped? | `src/services/mappers.ts` |
| How does HTTP auth work? | `src/services/http.ts`, `tokenStore.ts` |
| Mock vs real switch | `src/services/index.ts`, `mockConfig.ts` |
| Consent write logic (mock) | `src/lib/consentLogic.ts` |
| Enterprise mutations | `src/stores/enterprises.ts` |
| Revoke dialog + reasons | `src/components/ConfirmDialog.vue`, `useRevokeReasons.ts` |
| DND → hide pending | `src/lib/dndStatus.ts`, `useDndStatus.ts`, `pages/index.vue`, `pages/wallet.vue` |
| Design tokens | `src/style.css`, `tailwind.config.ts`, `design/` |

---

## 7. Domain mapping (API ↔ UI)

From `INTEGRATION.md` — critical for backend alignment:

| API | UI (`types.ts`) |
|---|---|
| `pe_id` | `Enterprise.id` |
| `lob_id` | `LOB.id` |
| `consent_id` (chash) | `LOB.consentId` — **required for all writes** |
| Channel `1` / `2` / both | `"SMS"` / `"Calls"` / `"Both"` |
| Status `0` / `1` / `2` | `pending` / `active` / `revoked` |
| Revoke | Must send `reason_id` from `getRevokeReasons()` |

Response envelope: `{ success: true, data: … }` — unwrapped in `http.ts`.

---

## 8. Testing & QA

### Automated

```bash
pnpm type-check   # nuxt typecheck
pnpm build        # production build (client + Nitro + PWA)
```

### Manual — mock

1. `pnpm dev`
2. Login with OTP `123456`
3. Visit `/__states` for loading/error/empty links
4. `/?mockDnd=NotInDnd` — confirm pending UI hidden on Home + Wallet
5. `/?mockDnd=FullDnd` — confirm pending UI visible
6. `/login?phone=9876543210` — confirm phone confirm view

### Manual — real API

1. Set `.env` (`NUXT_PUBLIC_USE_MOCK=false`, `WALLET_API_BASE_URL`)
2. Login: bootstrap → OTP (`222222` if debug) → reload page (session restore)
3. Home / Wallet load entities
4. Grant / revoke LOB, change channels, bulk actions
5. Activity + enterprise LOB history
6. Subscriber with `NotInDnd` — no pending surfaces
7. Operator / bootstrap brand colors applied

---

## 9. Adding a new feature (order)

Documented fully in `CONTRIBUTING.md`. Short version:

1. `src/services/types.ts` — add/extend types  
2. `src/data/mockData.ts` — seed data  
3. `src/services/mock/index.ts` — mock via `simulateRequest()`  
4. `src/services/real/index.ts` — real API call + mapper  
5. Extend `ConsentApi` in `services/index.ts` if new operation  
6. Composable or Pinia store  
7. Page + route  
8. Update `INTEGRATION.md` if backend contract changes  

---

## 10. Deferred work

See [`POLISH_BACKLOG.md`](./POLISH_BACKLOG.md). Highlights:

- **P15** — Profile not persisted  
- **P16** — Complaints client-only  
- **P17** — No ESLint  
- **P5** — Notifications not centralized in a store  
- **P6** — `lucide-vue-next` deprecated; migrate to `@lucide/vue`  

---

## 11. Documentation index

| Doc | Purpose |
|---|---|
| **HANDOFF.md** (this file) | Onboarding, architecture, checklist |
| [README.md](./README.md) | Run commands, env vars, mock params |
| [INTEGRATION.md](./INTEGRATION.md) | Endpoint ↔ `ConsentApi` mapping |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Production build, Docker, CI/CD |
| [openapi.yaml](./openapi.yaml) | API contract (source of truth) |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Conventions for new work |
| [UI_REFERENCE.md](./UI_REFERENCE.md) | Page/component quick reference |
| [POLISH_BACKLOG.md](./POLISH_BACKLOG.md) | Intentional tech debt |
| [design/](../design/) | Tokens, themes, component inventory |

---

## 12. Recent commit history (context)

```
7cda21e Hide pending UX for NotInDnd subscribers and polish auth/home
1469be8 Add motion polish and wallet filter bottom sheet
ff90d47 Align frontend with Wallet API OpenAPI contract
ce5045b Implement consent hub feature plan: auth, consent UX, and PWA install
```

---

## 13. Contact / handoff notes

- `.cursor/rules/` contains Cursor AI rules for this repo (optional; not required to run the app).
- `.env` is gitignored; use `.env.example` as template.
- Parent workspace may reference `../MIGRATION_PLAN.md` for historical migration context; this repo is self-contained.

**Suggested first task for a new engineer:** run mock mode, read `types.ts` + `INTEGRATION.md`, then point `NUXT_PUBLIC_USE_MOCK=false` at a staging Wallet API and walk the verification checklist in §8.
