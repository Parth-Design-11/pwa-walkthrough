# Contributing to Consent Hub (Vue)

This guide keeps new work — features, fixes, and UI polish — aligned with the architecture and design system established during the React → Vue migration.

**Related docs**

| Doc | Use when |
|---|---|
| [`HANDOFF.md`](./HANDOFF.md) | Onboarding — architecture, what's done, QA checklist |
| [`INTEGRATION.md`](./INTEGRATION.md) | Wiring or extending the data/API layer |
| [`design/`](../design/) | Tokens, brand themes, component inventory |
| [`POLISH_BACKLOG.md`](./POLISH_BACKLOG.md) | Deferring or picking up polish / tech debt |
| [`README.md`](./README.md) | Running the app, env vars, mock simulation |

---

## Core principles

1. **Screens never import mock data directly.** Pages and shared components read through composables, stores, or `api` from `src/services/`.
2. **One type per entity** lives in `src/services/types.ts`. That file is the contract the whole UI shares.
3. **Mock and real implementations both satisfy `ConsentApi`.** The UI should not branch on `NUXT_PUBLIC_USE_MOCK`.
4. **Every data-driven screen handles loading, empty, error, and retry** via `AsyncState` (or an equivalent pattern).
5. **Design tokens over hardcoded values.** Use semantic Tailwind classes (`bg-primary`, `text-muted-foreground`) backed by CSS variables in `src/style.css`.
6. **Defer, don't forget.** If polish or tech debt is out of scope, add a row to `POLISH_BACKLOG.md` instead of leaving a silent gap.

---

## Before you start — decision tree

```text
Visual only (spacing, copy, color, animation)?
  → design/ + /design route. Reuse ui/ components.

Needs new or changed server data?
  → types.ts → mock → real stub → composable/store → page.

New screen or route?
  → Same data pattern + AsyncState + auth middleware if login required.

Intentionally skipping something for later?
  → POLISH_BACKLOG.md
```

---

## Adding a new feature

Follow the layers in order. Do not skip steps.

### 1. Types (`src/services/types.ts`)

- Add or extend types here only.
- If the backend shape differs, map in `services/real/` — avoid leaking API-specific shapes into pages.

### 2. Data layer (`src/services/`)

| Step | File | What to do |
|---|---|---|
| Mock seed | `src/data/mockData.ts` | Add sample records |
| Mock API | `src/services/mock/index.ts` | Implement via `simulateRequest()` so `?mockState=` still works |
| Real API | `src/services/real/index.ts` | Implement + map via `mappers.ts`; extend if new `ConsentApi` method |
| Contract | `src/services/index.ts` | Extend `ConsentApi` if it's a new operation |

For **reads**, return typed data. For **writes**, resolve `void` on success and **reject on failure** so stores can revert optimistic updates.

Update [`INTEGRATION.md`](./INTEGRATION.md) when you add endpoints the backend must implement.

### 3. Composable or store

| Pattern | Use for | Examples |
|---|---|---|
| Composable + `useAppAsyncData` | One-off reads per screen | `useNotifications`, `useActivity`, `useComplaints` |
| Pinia store | Shared session state, mutations, optimistic updates | `enterprises`, `auth`, `brand` |

**Mutations:** follow the enterprises store pattern — optimistic update, call `api.*`, revert on rejection, toast on success/error.

### 4. Page (`src/pages/`)

- Nuxt file-based routing — add a `.vue` file under `src/pages/` (no manual route registration).
- Use `AsyncState` for any async fetch.
- Use existing shared components (`ConfirmDialog`, `BrandLogo`, `BottomNav`, etc.) before building new ones.
- Protected routes: auth middleware (`src/middleware/auth.global.ts`) redirects unauthenticated users. Public exceptions use `definePageMeta({ public: true })` — `/login`, `/design`, `/__states`, 404.

### 5. Verify

```sh
pnpm type-check
pnpm build
```

In the browser (mock mode):

- Happy path on the new/changed screen
- `?mockState=loading|error|empty` on that screen's data
- `?mockLatency=3000` if timing matters
- `?mockFailRate=0.5` for write operations

Add a link on `/__states` if the flow is critical for QA.

---

## UI polish and enhancements

### Design tokens

| Do | Don't |
|---|---|
| `bg-primary`, `text-muted-foreground`, `shadow-card`, `hero-gradient` | `bg-[#3A6BDF]` or inline `style="color: …"` |
| Change values in `src/style.css` | Duplicate token values in components |

When you change a token in `src/style.css`, also update:

- `design/design-tokens.md`
- `design/tokens.json`

**Check:** open `/design`, switch brands (`generic`, `jio`, `airtel`, `vi`) — your change should theme correctly.

### Components

- **Primitives:** `src/components/ui/` — Button, Card, Badge, Skeleton (shadcn-vue style, `cn()` utility).
- **Shared:** `src/components/` — `AsyncState`, `ConfirmDialog`, `OtpInput`, `BottomNav`, etc.
- **Inventory & variant rules:** [`design/components.md`](../design/components.md)

| Action | Variant |
|---|---|
| Grant / approve consent | `Button variant="success"` |
| Revoke / delete | `Button variant="destructive"` |
| Secondary action | `secondary` or `outline` |
| Status in lists | `.status-*` utility classes or `StatusBadge` |

Add new primitives under `components/ui/<name>/` with an `index.ts` export, matching existing files.

### Layout conventions

- App shell: `max-w-lg mx-auto` (mobile-first).
- Page headers: `hero-gradient` with `rounded-b-3xl`.
- Cards/lists: `rounded-2xl border bg-card shadow-card`.
- Scrollable pages: `pb-24` to clear bottom navigation.
- **Navigation:** three tabs only — Home, My Wallet, Profile. Do not reintroduce the Assistant tab unless product explicitly requests it.

### Brand theming

Use `useBrandStore()` — do not hardcode per-operator colors in pages. The store sets `data-brand` on `<html>`.

### Motion and animation

Deferred motion work is tracked in [`POLISH_BACKLOG.md`](./POLISH_BACKLOG.md) (P1, P2, P12, P14). When adding animation:

- Prefer CSS transitions or a Vue-native library (e.g. `@vueuse/motion`).
- Do not block API integration on cosmetic motion.

---

## Definition of done

Use this checklist before opening a PR or handing off work.

### Architecture

- [ ] No `import … from '@/data/mockData'` in pages or shared components
- [ ] Types added/changed only in `src/services/types.ts`
- [ ] New reads: `ConsentApi` + mock + real stub + composable (or store)
- [ ] New writes: `ConsentApi` + store with optimistic update and revert on failure
- [ ] `INTEGRATION.md` updated if backend work is required

### UI / UX

- [ ] Data screens use `AsyncState` (loading, empty, error, retry)
- [ ] Styling uses tokens and existing `ui/` components
- [ ] Brand themes verified on `/design`
- [ ] Toasts for success/error on user actions (vue-sonner)

### Quality

- [ ] `pnpm type-check` passes
- [ ] `pnpm build` passes
- [ ] Tested with `?mockState=` query params where applicable
- [ ] Deferred items logged in `POLISH_BACKLOG.md`

---

## Common mistakes

| Mistake | Correct approach |
|---|---|
| Importing `mockData` in a page | `api.getX()` via composable or store |
| Hardcoding hex colors | Semantic Tailwind classes from `style.css` |
| Custom red/green buttons | `Button` with `destructive` / `success` variants |
| Mutating mock data in a component | Store action → `api` mutation |
| New type defined inline in a page | Add to `services/types.ts` |
| Skipping error/empty states | Wrap content in `AsyncState` |
| Changing types without checking callers | Run `pnpm type-check` — it flags all usages |

---

## File placement quick reference

```text
src/
├── pages/              New screens (one .vue per route)
├── components/ui/      New design primitives
├── components/         Shared app components
├── composables/        Read hooks (useAppAsyncData-based)
├── server/api/         BFF routes (real mode only)
├── stores/             Session state + mutations
├── services/types.ts   All entity types
├── services/mock/      Mock implementation
├── services/real/      Wallet API adapter (auth, consent, DND — see HANDOFF.md)
├── data/mockData.ts    Seed data (mock layer only)
├── lib/                Pure helpers (consentLogic, dndStatus, motionPresets)
└── style.css           Design tokens (source of truth)
```

---

## Who owns what

| Designer / product | Engineering |
|---|---|
| Visual spec, token updates, `/design` review | `services/real/` for new endpoints; see `HANDOFF.md` §5 |
| Edge-case verification via `/__states` | Notifications, complaints, profile APIs (see `INTEGRATION.md`) |
| `POLISH_BACKLOG.md` prioritization | ESLint/CI (P17), code review against this guide |
| `design/` doc updates when tokens change | Backend response → type mapping |

---

## Getting help

- **Onboarding / big picture:** [`HANDOFF.md`](./HANDOFF.md).
- **Data contract questions:** start with `src/services/types.ts` and [`INTEGRATION.md`](./INTEGRATION.md).
- **Visual questions:** `/design` route and [`design/components.md`](../design/components.md).
- **What's intentionally missing:** [`POLISH_BACKLOG.md`](./POLISH_BACKLOG.md).

## Cursor AI enforcement

This repo includes [`.cursor/rules/`](./.cursor/rules/) so Cursor agents follow these conventions automatically:

| Rule file | When it applies |
|---|---|
| `consent-hub-core.mdc` | Every session in this repo |
| `consent-hub-data-layer.mdc` | Editing `services/`, `stores/`, `composables/`, `data/` |
| `consent-hub-ui.mdc` | Editing `pages/`, `components/`, `style.css`, `design/` |

If you open the parent `My Consent Hub` workspace (React + Vue), equivalent rules live in the parent `.cursor/rules/` with `consent-hub-vue/**` globs.
