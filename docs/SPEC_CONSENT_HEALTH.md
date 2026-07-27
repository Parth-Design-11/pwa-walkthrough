# Spec — Consent Health & Engagement

**Status:** Draft for implementation · **Owner:** Product · **Target:** Desktop Web Consent Wallet
**Stack:** Nuxt 3 · Vue 3 · Pinia · Tailwind · lucide · `@vueuse/motion` (mock data first, API later)
**Related routes:** `/wallet/overview`, `/wallet/consents`, `/wallet/review`, `/wallet/notifications`

**Scope:** three features only — (1) Consent Health Score, (2) Setup checklist, (3) Weekly summary.

---

## 1. Why this exists (goal)

Most consent tools only measure opt-ins. We want the opposite framing: help a user feel that a **small, relevant, well-managed set of consents is a "win"** — and make maintaining that set feel rewarding.

### Success looks like
- Users complete first-run setup instead of bouncing.
- Users understand at a glance whether their wallet is well-kept (the score).
- Users get a light, positive weekly nudge to come back and tidy up.

## 2. Non-goals & ethical guardrails

This product ships with an anti-dark-pattern commitment (see the public Trust page). The mechanic must reinforce it.

- ❌ **Never** reward approving *more* consents for its own sake. The score must not rise just because the user said "yes" to more brands.
- ❌ No fake urgency, no loss-framing ("your score will drop!"), no guilt notifications, no confetti on an opt-in.
- ✅ Reward **relevance** (consents the user engages with), **hygiene** (no stale/unreviewed items), and **control** (preferences/quiet hours set).
- ✅ Everything is explainable: clicking the score shows exactly what moved it.
- ✅ Revoking or reporting a bad consent should *raise* health, never lower it.

> Reviewer rule: **"Would this nudge survive being described out loud to the user?" If not, cut it.**

---

## 3. Feature breakdown

### 3.1 Consent Health Score
A single 0–100 score summarising how well-managed and relevant the user's wallet is.

- **Where:** hero card on `/wallet/overview`; compact ring badge in the account block.
- **States:** `Building` (< 3 consents → "add a few consents to see your health"), `Healthy` (≥ 80), `Needs attention` (50–79), `Cluttered` (< 50).
- **Interaction:** click → **breakdown panel** listing each factor, its current points, and a one-line "how to improve".
- **Motion:** ring animates 0 → value on first paint (`@vueuse/motion`), respects `prefers-reduced-motion`.

### 3.2 Setup checklist
Guided first-run completion that doubles as the score's initial ramp.

- **Steps:** verify number, set language, set quiet hours, review claimed consents, set global frequency.
- **Behaviour:** progress bar; each step deep-links to where it's completed; card auto-hides once all steps are done; dismissible.
- **Where:** card on `/wallet/overview` for new / incomplete accounts.

### 3.3 Weekly summary
A short, positive weekly recap framing the *value* of a well-kept wallet.

- **Content:** e.g. "This week: 12 unwanted messages blocked, 6 brands you engage with kept, 3 claims reviewed." Ends with at most one gentle suggestion (e.g. "2 consents look dormant — take a look").
- **Behaviour:** generated once per ISO week; surfaces as an entry in `/wallet/notifications`. In-app only for v1 (email/SMS later).
- **Tone:** benefits received, never opt-in counts; no penalty language if the user skipped a week.

---

## 4. Data model

Extend `src/data/walletMock.ts` first; mirror in the API later.

```ts
// Engagement signal per consent (mock now, event-derived later) — feeds the score
export interface ConsentEngagement {
  consentId: string;
  messagesReceived30d: number;
  lastInteractionAt: string | null;
  userMuted: boolean;
}

export interface HealthFactor {
  key: "hygiene" | "relevance" | "control" | "verification";
  label: string;
  points: number;      // current contribution
  maxPoints: number;   // cap for this factor
  hint: string;        // "how to improve" one-liner
}

export interface ConsentHealth {
  score: number;                 // 0..100 = sum of factor points
  state: "building" | "healthy" | "attention" | "cluttered";
  factors: HealthFactor[];
  updatedAt: string;
}

export interface SetupStep {
  key: "verify_number" | "language" | "quiet_hours" | "review_claims" | "frequency";
  label: string;
  done: boolean;
  route: string;       // where the step is completed
}

export interface WeeklySummary {
  week: string;                  // ISO week, e.g. "2026-W30"
  messagesBlocked: number;
  relevantBrandsKept: number;
  claimsReviewed: number;
  suggestion: string | null;     // at most one gentle nudge
}
```

## 5. Scoring algorithm (concrete)

Score = sum of four capped factors (total 100). Deterministic and explainable. Compute in a pure helper `computeConsentHealth(consents, engagement, prefs)` so it is unit-testable and identical on client/server.

| Factor | Max | How it's earned |
|---|---:|---|
| **Hygiene** | 35 | `35 × (1 − unhealthyRatio)` where `unhealthy = dormant + unreviewed + expired-not-actioned` over total. |
| **Relevance** | 30 | `30 × engagedShare` where `engagedShare = engaged / max(1, active)`. "Engaged" = communicated recently and not muted. |
| **Control** | 20 | +10 quiet hours set, +5 global frequency set, +5 ≥1 industry/enterprise rule set. |
| **Verification** | 15 | `15 × verifiedActiveShare`. |

Rules:
- Revoking/reporting a dormant or spam consent **removes it from the `unhealthy` and `active` denominators**, so health goes **up**. This is the key anti-dark-pattern property — cover it with a test.
- Adding a new consent does **not** increase the score by itself; it only helps once engagement appears.
- Clamp to `0..100`, round to integer.
- State thresholds: `building` if active < 3, else `healthy ≥ 80`, `attention 50–79`, `cluttered < 50`.

Unit tests: empty wallet, all-dormant wallet, revoke raises score, new opt-in doesn't raise score.

## 6. Architecture / where code goes

- **Store:** `src/stores/consentHealth.ts` (Pinia) — holds `health`, `setupSteps`, `weeklySummary`; actions `recompute()`, `completeStep(key)`, `dismissChecklist()`.
- **Pure logic:** `src/composables/useConsentHealth.ts` → `computeConsentHealth(...)`. No Vue/DOM inside; unit-tested.
- **Mock data:** extend `src/data/walletMock.ts` with `mockEngagement`, seed setup steps + a sample weekly summary.
- **Components** (`src/components/wallet/health/`):
  - `HealthScoreCard.vue` (ring + state + click → breakdown)
  - `HealthBreakdownPanel.vue`
  - `SetupChecklist.vue`
  - `WeeklySummaryCard.vue`
- **Pages touched:** `overview.vue` (score card + checklist), `notifications.vue` (weekly summary entry).

## 7. API contract (for real backend later)

Until the backend exists, the store reads from mock + `computeConsentHealth`. When wired (everything **per number** for multi-SIM):

```
GET  /api/wallet/{numberId}/health          → ConsentHealth
GET  /api/wallet/{numberId}/setup           → SetupStep[]
POST /api/wallet/{numberId}/setup/{key}/done
GET  /api/wallet/{numberId}/summary/weekly   → WeeklySummary
```

Score must be recomputable server-side from the same rules so client and server never disagree.

## 8. Analytics events

- `health_score_viewed { score, state }`
- `health_breakdown_opened { factor_clicked }`
- `setup_step_completed { key }` · `setup_checklist_completed`
- `weekly_summary_opened { week }`

## 9. Acceptance criteria

- **Score:** renders on overview; clicking opens a breakdown that sums to the displayed score; animation respects reduced-motion; recomputes when a consent is revoked/reviewed.
- **Ethics regression test:** approving a brand alone does not raise the score; revoking a dormant/spam consent raises it.
- **Checklist:** each step deep-links correctly; progress reflects real state; card auto-hides when all steps done and stays hidden after dismiss.
- **Weekly summary:** generated once per ISO week; appears in notifications; no penalty/guilt language when a week was skipped.

## 10. Rollout

1. **Phase 1 (mock):** score + breakdown + setup checklist on overview.
2. **Phase 2:** weekly summary in notifications + real API + analytics.

## 11. Open questions

- Dormant threshold for the score (default 120 days) — confirm with data/legal.
- Does "control" credit require *saving* a rule or just visiting preferences? (Spec assumes saving.)
- Weekly summary delivery: in-app only for v1, or email/SMS later?

---

## Appendix A — Spec template (reuse for the other features in the sheet)

Copy this per feature to turn a one-line row into something a developer can build:

```md
### <Feature name>
- **Problem / why:** <the user pain in one or two sentences>
- **User story:** As a <user>, I want <capability> so that <benefit>.
- **Where (routes/components):** <exact pages and components>
- **UX & states:** <empty / loading / error / success / edge states>
- **Data model:** <new/changed types, sample shape>
- **Logic / rules:** <algorithms, validation, precedence, edge cases>
- **API contract:** <endpoints + request/response, or "mock only for now">
- **Analytics:** <events + properties>
- **Acceptance criteria:** <checklist a reviewer can verify>
- **Out of scope:** <what this explicitly does NOT do>
```

## Appendix B — How to share this spec with a developer

- **This file lives in the repo** (`docs/SPEC_CONSENT_HEALTH.md`), so it versions with the code — the most durable option. Share the repo link/path.
- **GitHub Issue / PR description:** paste the relevant section; link back to this file.
- **Notion / Confluence:** markdown pastes cleanly (both available via MCP in this workspace).
- **Jira:** one epic with a story per §3 feature; use the §9 acceptance criteria as each story's AC (Jira available via MCP here too).
- **PDF:** `pandoc docs/SPEC_CONSENT_HEALTH.md -o spec.pdf`, or VS Code "Markdown PDF", if you need something to email.
