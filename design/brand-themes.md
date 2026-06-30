# Brand Themes

The app supports per-operator theming. Themes are driven by a `data-brand` attribute on the root `<html>` element; the active theme overrides a subset of color tokens (primary, accent, ring, and the hero / card-header gradients).

## How it works

```text
<html data-brand="airtel">   →   CSS rule :root[data-brand="airtel"] { --primary: ...; --accent: ...; }
```

In the running app this attribute is set in code (in the M1 `/design` showcase it's toggled by the brand switcher; in later milestones a Pinia `brand` store will own it, mirroring the React app's `BrandContext` which persisted the choice to `localStorage`).

All overrides live in [`../src/style.css`](../src/style.css).

## Theme values

| Brand | Hint color | `--primary` | Hero / header gradient |
|---|---|---|---|
| **generic** (default) | blue `#3A6BDF` | `222 72% 55%` | solid brand blue |
| **jio** | deep blue `#0A2885` | `228 85% 28%` | solid deep blue |
| **airtel** | red `#ED1C24` | `357 86% 52%` | dark gradient header (`#1f1f1f → #383838`) |
| **vi** | crimson `#E60000` | `0 100% 45%` | yellow card header (`hsl(45 100% 50%)`) with dark header text |

Each brand overrides: `--primary`, `--accent`, `--ring`, `--brand-primary`, `--brand-primary-dark`, `--hero-gradient`, `--card-header-gradient`, `--chip-active` (and `--card-header-foreground` for VI).

## Tokens that do NOT change per brand

Background, foreground, card, success, warning, destructive, muted, and border stay constant across brands — only the brand/accent identity colors and gradients change. This keeps status semantics (e.g. success = green) consistent regardless of operator.

## Verifying

Open `/design` and use the **Brand theme (live)** switcher at the top — every component below recolors instantly. This is the quickest way for the eng lead to confirm theming works end-to-end.
