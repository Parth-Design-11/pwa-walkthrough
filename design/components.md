# Component Inventory

UI primitives live in [`../src/components/ui/`](../src/components/ui/), following the shadcn-vue convention (one folder per component, with an `index.ts` exporting the component and its `cva` variants).

> This list grows each milestone. M1 ships the foundational primitives below. Interactive primitives (Dialog, Switch, Tabs, etc.) arrive in later milestones via `reka-ui`.

## Button

`src/components/ui/button/` — `<Button>`

| Prop | Values | Default |
|---|---|---|
| `variant` | `default`, `secondary`, `success`, `destructive`, `outline`, `ghost`, `link` | `default` |
| `size` | `default`, `sm`, `lg`, `icon` | `default` |
| `disabled` | boolean | `false` |
| `class` | extra Tailwind classes | — |

**When to use which variant:**

| Variant | Use for |
|---|---|
| `default` (primary) | The main action on a screen (e.g. "Continue") |
| `success` | Granting / approving consent |
| `destructive` | Revoking consent, deleting, irreversible actions |
| `secondary` | Secondary actions next to a primary |
| `outline` | Tertiary / "Manage" style actions |
| `ghost` | Low-emphasis actions, icon buttons in toolbars |
| `link` | Inline navigation styled as a link |

```vue
<Button variant="success" size="sm"><Check /> Approve</Button>
```

## Badge

`src/components/ui/badge/` — `<Badge>`

| Prop | Values | Default |
|---|---|---|
| `variant` | `default`, `secondary`, `success`, `warning`, `destructive`, `outline` | `default` |

Use for compact status labels (e.g. consent state on a card). For the tinted "pill" style used in lists, use the `.status-*` utility classes instead (see below).

```vue
<Badge variant="success">Active</Badge>
```

## Status pills

Not a component — utility classes in `src/style.css`, applied to a `<span>`:

| Class | Meaning |
|---|---|
| `.status-active` | Active consent |
| `.status-pending` | Awaiting approval |
| `.status-expiring` | Expiring soon |
| `.status-revoked` | Revoked |

```vue
<span class="rounded-full px-3 py-1 text-xs font-semibold status-active">Active</span>
```

## Card

`src/components/ui/card/` — `<Card>` plus subcomponents:

| Component | Role |
|---|---|
| `Card` | Rounded (`rounded-2xl`), bordered surface with `shadow-card` |
| `CardHeader` | Header container (padding + vertical spacing) |
| `CardTitle` | Title text (`text-lg font-semibold`) |
| `CardDescription` | Muted subtitle |
| `CardContent` | Body content |
| `CardFooter` | Footer (actions) |

```vue
<Card>
  <CardHeader>
    <CardTitle>HDFC Bank</CardTitle>
    <CardDescription>Banking & Financial Services</CardDescription>
  </CardHeader>
  <CardContent>4 active consents · 1 revoked</CardContent>
  <CardFooter class="gap-2">
    <Button size="sm" variant="success">Approve</Button>
    <Button size="sm" variant="outline">Manage</Button>
  </CardFooter>
</Card>
```

### Gradient header surfaces

For brand-colored headers, apply the `.card-header-gradient` class and use `.card-header-text` / `.card-header-text-muted` for foreground text (these adapt per brand, including VI's dark-on-yellow case).

## Conventions

- **Naming:** PascalCase component files; folder per component with `index.ts`.
- **Styling:** never hardcode hex — use token-backed classes (`bg-primary`, `text-muted-foreground`, etc.).
- **Class merging:** components accept a `class` prop merged via `cn()` (`src/lib/utils.ts`), so callers can extend styles safely.
- **Icons:** [`lucide-vue-next`](https://lucide.dev) (mirrors `lucide-react` from the original app).
