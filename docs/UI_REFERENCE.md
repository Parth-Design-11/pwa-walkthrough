# UI & Screen Reference

Quick lookup for every page, route, component, and reusable UI pattern in the Consent Hub Vue app. Use this while coding or briefing Agent mode.

**Live previews:** `pnpm dev` → http://localhost:4000  
**Visual style guide:** http://localhost:8081/design  
**Detailed component docs:** [`design/components.md`](../design/components.md)

---

## App shell

| File | Role |
|---|---|
| `src/App.vue` | Root layout: `max-w-lg` container, `<RouterView>`, `<BottomNav>`, toast host (`vue-sonner`) |
| `src/main.ts` | Vue app bootstrap, Pinia, router |
| `src/style.css` | Design tokens (CSS variables) + utility classes |
| `src/router/index.ts` | All routes + auth guard |

**Layout conventions**

- Mobile shell: `max-w-lg mx-auto`
- Scrollable pages: `pb-24` (clears fixed bottom nav)
- Page headers: `hero-gradient` + `rounded-2xl` or `rounded-b-3xl`
- Cards/lists: `rounded-2xl border bg-card shadow-card`
- Frosted bars: `frosted-surface` (bottom nav, sticky headers)

---

## Routes & pages

| Route | File | Auth | Purpose |
|---|---|---|---|
| `/login` | `pages/LoginPage.vue` | Public | OTP login gate (`123456` in mock); inline error for wrong OTP |
| `/` | `pages/HomePage.vue` | Required | Dashboard: stats, enterprise list, notifications bell, brand switcher |
| `/wallet` | `pages/WalletPage.vue` | Required | Searchable consent wallet with status filters |
| `/enterprise/:id` | `pages/EnterpriseDetailPage.vue` | Required | Grant/revoke consent, channels, bulk actions |
| `/notifications` | `pages/NotificationsPage.vue` | Required | Notification feed |
| `/activity` | `pages/ActivityPage.vue` | Required | Consent activity log (optional `?enterprise=` filter) |
| `/complaint` | `pages/ComplaintPage.vue` | Required | File a new complaint (client-only submit today) |
| `/complaint-history` | `pages/ComplaintHistoryPage.vue` | Required | Past complaints list |
| `/profile` | `pages/ProfilePage.vue` | Required | User profile, language, notification prefs, logout |
| `/design` | `pages/DesignSystem.vue` | Public | Living design system / token showcase |
| `/__states` | `pages/StatesGallery.vue` | Public (mock only) | QA gallery for loading/error/empty states |
| `*` | `pages/NotFoundPage.vue` | Public | 404 page |

**Bottom nav tabs** (shown on `/`, `/wallet`, `/profile` only): Home · My Wallet · Profile  
Assistant / `/agent` is intentionally removed.

### Page → data source

| Page | Data / state |
|---|---|
| `HomePage` | `useEnterpriseStore`, `useBrandStore`, `useNotifications` |
| `WalletPage` | `useEnterpriseStore` |
| `EnterpriseDetailPage` | `useEnterpriseStore` + mutations |
| `NotificationsPage` | `useNotifications` |
| `ActivityPage` | `useActivity`, `useEnterpriseStore` (filter) |
| `ComplaintHistoryPage` | `useComplaints` |
| `ComplaintPage` | Local form state (not yet on `ConsentApi`) |
| `ProfilePage` | `useAuthStore` + local profile state |
| `LoginPage` | `useAuthStore` → `api.verifyOtp` |
| `DesignSystem` | `useBrandStore` |
| `StatesGallery` | Static demos + links to `?mockState=` |

---

## Shared components

Import from `@/components/…` unless noted.

| Component | File | Use for |
|---|---|---|
| **AsyncState** | `AsyncState.vue` | Standard loading / error / empty / content wrapper for any fetch |
| **BottomNav** | `BottomNav.vue` | Fixed 3-tab navigation (auto-hidden on other routes) |
| **BrandLogo** | `BrandLogo.vue` | Logo image with initials fallback on load error |
| **WiselyLogo** | `WiselyLogo.vue` | App mark SVG (`color` prop for tint) |
| **StatusBadge** | `StatusBadge.vue` | Consent status pill (`active` / `pending` / `expiring` / `revoked`) |
| **ConfirmDialog** | `ConfirmDialog.vue` | Modal for grant/revoke confirmations; optional reasons + channel picker |
| **EnterpriseBrandSection** | `EnterpriseBrandSection.vue` | Expandable brand block with LOB toggles and channel chips |
| **OtpInput** | `OtpInput.vue` | 6-digit OTP boxes (`variant`: `light` \| `onHero`) |

### AsyncState props (quick ref)

```vue
<AsyncState
  :loading="loading"
  :error="error"
  :is-empty="items.length === 0"
  empty-title="Optional title"
  empty-message="Optional message"
  :skeleton-rows="4"
  @retry="reload"
>
  <!-- default slot = loaded content -->
</AsyncState>
```

Named slots: `#loading`, `#empty`, `#error`.

### ConfirmDialog props (quick ref)

| Prop | Notes |
|---|---|
| `open` | v-model visibility |
| `title`, `description` | Copy |
| `variant` | `default` \| `destructive` \| `success` |
| `showReasons` | Revoke reason chips |
| `showChannels` | Channel multi-select for grant |
| `availableChannels` | `Channel[]` from types |
| `busy` | Disables actions while saving |

### OtpInput

| Prop | Default |
|---|---|
| `length` | `6` |
| `autofocus` | `false` |
| `variant` | `light` |
| `error` | `false` — red destructive borders when OTP verification failed |

Emits `@complete` with the full OTP string.

---

## UI primitives (`src/components/ui/`)

shadcn-vue style — import from `@/components/ui/<name>`.

### Button

`import { Button } from "@/components/ui/button"`

| `variant` | When to use |
|---|---|
| `default` | Primary CTA |
| `success` | Grant / approve consent |
| `destructive` | Revoke / delete |
| `secondary` | Secondary action |
| `outline` | Tertiary / “Manage” |
| `ghost` | Low emphasis, icon toolbars |
| `link` | Inline link style |

| `size` | `default` \| `sm` \| `lg` \| `icon` |

### Badge

`import { Badge } from "@/components/ui/badge"`

Variants: `default`, `secondary`, `success`, `warning`, `destructive`, `outline`.

### Card

`import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"`

Composable card surface. For brand-colored headers use `.card-header-gradient` + `.card-header-text` classes.

### Skeleton

`import { Skeleton } from "@/components/ui/skeleton"`

Loading placeholders (used inside `AsyncState` by default).

---

## CSS utilities (not components)

Defined in `src/style.css` — prefer these over one-off styles.

| Class | Purpose |
|---|---|
| `.hero-gradient` | Primary gradient page header background |
| `.card-header-gradient` | Brand-adaptive gradient for card headers |
| `.card-header-text` | Foreground text on gradient headers |
| `.card-header-text-muted` | Muted text on gradient headers |
| `.frosted-surface` | Blurred translucent bar (nav, sticky header) |
| `.shadow-card` | Standard card elevation |
| `.shadow-elevated` | Higher elevation |
| `.status-active` | Green consent pill |
| `.status-pending` | Amber pending pill |
| `.status-expiring` | Warning expiring pill |
| `.status-revoked` | Red revoked pill |

**Semantic Tailwind tokens** (from CSS variables): `bg-primary`, `text-muted-foreground`, `bg-card`, `border-border`, `text-destructive`, `bg-success`, etc.

**Brand themes:** `generic` \| `jio` \| `airtel` \| `vi` — set via `useBrandStore()` on `<html data-brand="…">`.

---

## Composables

| Composable | File | Returns |
|---|---|---|
| `useAsyncData` | `composables/useAsyncData.ts` | Generic fetch state (`data`, `loading`, `error`, `reload`) |
| `useNotifications` | `composables/useNotifications.ts` | `notifications`, `loading`, `error`, `reload` |
| `useActivity` | `composables/useActivity.ts` | `activity`, `loading`, `error`, `reload` |
| `useComplaints` | `composables/useComplaints.ts` | `complaints`, `loading`, `error`, `reload` |

---

## Pinia stores

| Store | File | Holds |
|---|---|---|
| `useAuthStore` | `stores/auth.ts` | Login session (`loggedIn`, `login`, `logout`) |
| `useBrandStore` | `stores/brand.ts` | Operator brand theme + `cycleBrand()` |
| `useEnterpriseStore` | `stores/enterprises.ts` | Enterprise/consent data + grant/revoke mutations |

---

## Assets

**Operator / app logos:** `src/assets/logos/`

| File | Used on |
|---|---|
| `jio.png`, `airtel.png`, `vi.png`, `tanla.svg` | Login, Profile |
| `hdfc.png`, `apollo.png`, `amazon.jpeg`, … | Mock enterprise data (`mockData.ts`) |

Use `<BrandLogo :src="…" :name="…" />` for enterprise/brand images in lists.

---

## Data types (for props & templates)

All in `src/services/types.ts`:

| Type | Key fields |
|---|---|
| `Enterprise` | `id`, `name`, `logo`, `industry`, `status`, `statusLabel`, `tags`, `brands` |
| `Brand` | `id`, `name`, `category`, `logo`, `lobs` |
| `LOB` | `id`, `name`, `consentEnabled`, `preferredChannels`, `availableChannels`, `perks` |
| `Channel` | `"SMS"` \| `"Voice"` \| `"Push"` \| `"Email"` |
| `ConsentStatus` | `"active"` \| `"pending"` \| `"expiring"` \| `"revoked"` |
| `AppNotification` | `id`, `title`, `body`, `read`, `timestamp`, … |
| `ActivityItem` | `id`, `action`, `enterpriseName`, `timestamp`, … |
| `Complaint` | `id`, `subject`, `status`, `createdAt`, … |

---

## Icons

Package: `lucide-vue-next` (import named icons, e.g. `import { Bell } from "lucide-vue-next"`).

Common icons in use: `Home`, `Wallet`, `User`, `Bell`, `Search`, `ArrowLeft`, `ShieldCheck`, `ShieldOff`, `Check`, `History`, `ChevronDown`, `SlidersHorizontal`, `Compass`, etc.

---

## Toasts

`import { toast } from "vue-sonner"`

```ts
toast.success("Consent granted");
toast.error("Something went wrong");
```

Host is in `App.vue` (`<Toaster position="top-center" rich-colors />`).

---

## Mock QA helpers

Append to any URL in dev (mock mode):

| Param | Effect |
|---|---|
| `?mockState=loading` | Stuck loading |
| `?mockState=error` | Error + retry |
| `?mockState=empty` | Empty state |
| `?mockLatency=3000` | 3s delay |
| `?mockFailRate=0.5` | Random failures (mutations) |

Example: `http://localhost:8081/notifications?mockState=error`

---

## File tree (quick)

```text
src/
├── App.vue
├── pages/           ← one file per route (table above)
├── components/    ← shared (table above)
│   └── ui/          ← Button, Badge, Card, Skeleton
├── composables/
├── stores/
├── services/        ← api + types (see INTEGRATION.md)
├── data/mockData.ts ← seed data only (never import in pages)
├── lib/utils.ts     ← cn() class merger
├── lib/consentLogic.ts
└── style.css        ← tokens + utilities
```

---

## Related docs

| Doc | Contents |
|---|---|
| [`CONTRIBUTING.md`](./CONTRIBUTING.md) | How to add features without breaking conventions |
| [`INTEGRATION.md`](./INTEGRATION.md) | API contract for backend wiring |
| [`design/design-tokens.md`](../design/design-tokens.md) | Full token reference |
| [`design/brand-themes.md`](../design/brand-themes.md) | Per-operator theming |
| [`POLISH_BACKLOG.md`](./POLISH_BACKLOG.md) | Deferred polish items |
