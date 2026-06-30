# Polish & Tech-Debt Backlog

Intentionally deferred items, to be picked up in the final polish milestone (after core screens are built). Each notes the milestone it originated from and why it was deferred. None of these block API integration.

> Convention: when you defer something during a milestone, add a row here instead of leaving a silent gap.

## Visual / motion

| # | Item | Origin | Notes |
|---|---|---|---|
| ~~P1~~ | ~~Re-add entrance animations (fade/slide on lists, stats, cards)~~ | M3 | ✅ Done — `@vueuse/motion` stagger on Home, Wallet, Activity. |
| ~~P2~~ | ~~Home "Who can contact you" auto-scrolling carousel~~ | M3 | ✅ Done — `useAutoScrollCarousel` pauses on touch/hover. |
| ~~P3~~ | ~~Wallet advanced filters as a slide-in drawer~~ | M3 | ✅ Done — `BottomSheet` with Apply / Clear all. |
| ~~P12~~ | ~~Re-add motion to Enterprise Detail (expand/collapse, toggle spring, dialog spring)~~ | M4 | ✅ Done — brand collapse, LOB channel reveal, spring toggles, staggered brands. |
| P13 | Mock writes reset on full reload | M4 | Optimistic writes update store state for the session but `getEnterprises()` re-serves seed data on reload (deterministic mock). Real API will persist. |
| ~~P14~~ | ~~Re-add motion to M5 screens~~ | M5 | ✅ Done — login step transition, complaint success pop, bottom-sheet slide, dialog spring (`ConfirmDialog`). |
| P15 | Profile name/email + notifications/language are local-only | M5 | Not persisted or sent anywhere. Wire to a profile store + `TODO(api)` during integration. |
| P16 | Complaint submission is client-only | M5 | Generates a fake ID; not posted. Add `submitComplaint()` to the service layer (`TODO(api)`) and refresh Complaint History from it. |
| P17 | No ESLint config | M7 | Type-checking (`vue-tsc`) is wired and green, but ESLint isn't set up. Add `eslint` + `eslint-plugin-vue` + TS config for lint-on-commit if the team wants it. |

## Architecture / consistency

| # | Item | Origin | Notes |
|---|---|---|---|
| ~~P4~~ | ~~`/design` page uses local brand state~~ | M3 | ✅ Done in M6 — `/design` now uses `useBrandStore`. |
| P5 | Centralize notifications in a store | M2/M3 | Home computes the unread badge via its own `useNotifications()` fetch, separate from the Notifications screen. Consider a shared store like `enterprises`. |
| P6 | Migrate `lucide-vue-next` → `@lucide/vue` | M1 | Install warned the package is deprecated. Low risk, do in one sweep. |

## Design system

| # | Item | Origin | Notes |
|---|---|---|---|
| P7 | Auto-generate `design/tokens.json` + `design-tokens.md` from `style.css` | M1 | Currently hand-derived. Add a small script if tokens start changing often. |
| P8 | Populate `design/screenshots/` | M1 | Folder is empty; capture per-brand reference images. |
| P9 | Wire dark-mode toggle | M1 | `.dark` token set exists in `style.css` but isn't toggleable in the UI. |
| P10 | `StatusBadge` uses emoji glyphs (●⏳⚠✕) | M3 | Consider replacing with lucide icons for cross-platform consistency. |

## Integration readiness (tracked, expected)

| # | Item | Origin | Notes |
|---|---|---|---|
| ~~P11~~ | ~~Implement `services/real/` consent + auth endpoints~~ | M2 | ✅ Done — `real/index.ts`, `walletAuth.ts`, `http.ts`, `mappers.ts`. Remaining: notifications, complaints, profile (no OpenAPI yet). |

## How we'll close these

Picked up in the final polish milestone (after M5), or opportunistically when a related area is touched. Update the status column / remove the row when done.
