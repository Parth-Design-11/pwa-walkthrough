# Design Tokens

All tokens are defined as **HSL channel** CSS variables in [`../src/style.css`](../src/style.css) and exposed to Tailwind via [`../tailwind.config.ts`](../tailwind.config.ts).

> **HSL values are canonical** (copied from `src/style.css`). Hex values are approximate, provided only for quick reference / Figma. The format `222 72% 55%` means `hsl(222, 72%, 55%)`.

## Color tokens (default / light theme)

| Token | CSS variable | HSL | Approx. hex | Usage |
|---|---|---|---|---|
| Background | `--background` | `210 20% 97%` | `#F5F7F8` | App background |
| Foreground | `--foreground` | `220 30% 15%` | `#1B2335` | Default text |
| Card | `--card` | `0 0% 100%` | `#FFFFFF` | Card surface |
| Card foreground | `--card-foreground` | `220 30% 15%` | `#1B2335` | Text on cards |
| Popover | `--popover` | `0 0% 100%` | `#FFFFFF` | Popover/menu surface |
| Primary | `--primary` | `222 72% 55%` | `#3A6BDF` | Primary actions, active nav |
| Primary foreground | `--primary-foreground` | `0 0% 100%` | `#FFFFFF` | Text on primary |
| Secondary | `--secondary` | `220 20% 95%` | `#EEF0F4` | Secondary buttons/surfaces |
| Secondary foreground | `--secondary-foreground` | `220 30% 15%` | `#1B2335` | Text on secondary |
| Muted | `--muted` | `210 15% 93%` | `#E8EBEF` | Muted backgrounds |
| Muted foreground | `--muted-foreground` | `215 16% 47%` | `#6B7689` | Helper / secondary text |
| Accent | `--accent` | `222 72% 55%` | `#3A6BDF` | Accent highlights, active icons |
| Accent foreground | `--accent-foreground` | `0 0% 100%` | `#FFFFFF` | Text on accent |
| Destructive | `--destructive` | `0 70% 55%` | `#DD3C3C` | Revoke / delete / errors |
| Destructive foreground | `--destructive-foreground` | `0 0% 100%` | `#FFFFFF` | Text on destructive |
| Warning | `--warning` | `40 90% 55%` | `#F4AF25` | Expiring / caution states |
| Warning foreground | `--warning-foreground` | `30 80% 20%` | `#5C3D0A` | Text on warning |
| Success | `--success` | `152 60% 42%` | `#2AAA6E` | Granted / active states |
| Success foreground | `--success-foreground` | `0 0% 100%` | `#FFFFFF` | Text on success |
| Border | `--border` | `220 13% 91%` | `#E3E6EB` | Borders, dividers |
| Input | `--input` | `220 13% 91%` | `#E3E6EB` | Input borders |
| Ring | `--ring` | `222 72% 55%` | `#3A6BDF` | Focus rings |

## Status pill colors

Utility classes in `src/style.css` (used for consent status):

| Class | Appearance | Meaning |
|---|---|---|
| `.status-active` | green tint (`bg-green-500/10 text-green-600`) | Active consent |
| `.status-pending` | amber tint (`bg-amber-500/10 text-amber-600`) | Awaiting approval |
| `.status-expiring` | orange tint (`bg-orange-500/10 text-orange-500`) | Expiring soon |
| `.status-revoked` | red tint (`bg-red-500/10 text-red-600`) | Revoked |

## Radius

| Token | Value | Notes |
|---|---|---|
| `--radius` | `1rem` | Base radius |
| Tailwind `rounded-lg` | `var(--radius)` | 1rem |
| Tailwind `rounded-md` | `calc(var(--radius) - 4px)` | |
| Tailwind `rounded-sm` | `calc(var(--radius) - 8px)` | |
| Tailwind `rounded-xl` | `1rem` | |
| Tailwind `rounded-2xl` | `1.5rem` | Cards |

## Typography

| Token | Value |
|---|---|
| `--font-display` | `'Inter', system-ui, sans-serif` (headings) |
| `--font-body` | `'Inter', system-ui, sans-serif` (body) |
| Loaded weights | 400, 500, 600, 700, 800 (Google Fonts) |

| Role | Example classes |
|---|---|
| Display / heading | `text-3xl font-extrabold` |
| Subheading | `text-xl font-semibold` |
| Body | `text-base` |
| Helper / muted | `text-sm text-muted-foreground` |

## Shadows & surfaces (custom tokens)

| Token | Value / effect | Usage |
|---|---|---|
| `--shadow-card` | layered soft shadow | Cards (`.shadow-card`) |
| `--shadow-elevated` | `0 8px 30px rgba(0,0,0,0.06)` | Elevated surfaces (`.shadow-elevated`) |
| `--frosted-bg` / `--frosted-border` | translucent white + blur | `.frosted-surface` (nav, overlays) |
| `--hero-gradient` | brand-driven | `.hero-gradient` (headers) |
| `--card-header-gradient` | brand-driven | `.card-header-gradient` |
| `--vault-bezier` | `cubic-bezier(0.22, 1, 0.36, 1)` | Animation easing |

## Dark mode

A `.dark` class variant is defined in `src/style.css` (e.g. `--background: 222 50% 6%`, `--primary: 150 60% 45%`). It is **available but not yet wired to a toggle** — noted here so the dev team knows it exists.
