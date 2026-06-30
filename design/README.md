# Consent Hub — Design System Documentation

This folder documents the design foundations of the Consent Hub app so designers, the dev team, and the engineering lead can understand and preserve them.

## Documentation

Engineering docs: [`docs/`](../docs/) — handoff, integration, deployment, contributing.

## Source of truth

> **Code is the single source of truth. These docs describe and reference it — they do not replace it.**

| Concern | Canonical location |
|---|---|
| Token values (colors, radius, shadows, fonts) | `../src/style.css` (CSS variables) |
| Token → Tailwind mapping | `../tailwind.config.ts` |
| Component styling | `../src/components/ui/` |
| Live visual reference | the `/design` route in the running app |

If a value here ever disagrees with `src/style.css`, **`src/style.css` wins**. The tables in `design-tokens.md` and the values in `tokens.json` are derived from it.

## Contents

| File | What it covers |
|---|---|
| [`design-tokens.md`](./design-tokens.md) | Every token: colors, typography, radius, shadows, custom surfaces, with HSL + approx. hex + usage |
| [`brand-themes.md`](./brand-themes.md) | How `data-brand` re-themes the app (generic / jio / airtel / vi) |
| [`components.md`](./components.md) | Component inventory: Button, Badge, Card, status pills — variants and when to use them |
| [`tokens.json`](./tokens.json) | Machine-readable tokens for Figma / Style Dictionary sync |
| [`screenshots/`](./screenshots) | Exported visual references (see folder README for how to add) |

## The living style guide (`/design`)

The most reliable documentation is the **`/design` route** in the running app — it renders from the real components, so it can never drift from the code.

```sh
pnpm dev
# open http://localhost:8081/design
```

It shows the brand switcher, typography, color tokens, all button/badge variants, status pills, and sample cards.

## How tokens flow to the UI

```text
src/style.css            tailwind.config.ts          components / templates
  --primary: 222 72% 55%  →  colors.primary =       →  class="bg-primary
  (HSL channels)             hsl(var(--primary))         text-primary-foreground"
```

Because Tailwind reads the CSS variables (not hardcoded hex), changing one variable in `src/style.css` recolors the entire app — including all four brand themes.

## Keeping docs in sync

- When you change a token in `src/style.css`, update the matching row in `design-tokens.md` and the entry in `tokens.json`.
- If tokens start changing frequently, ask the dev team to add a small generator script so `design-tokens.md` + `tokens.json` are produced automatically from `src/style.css` (avoids manual drift).
