from collections import OrderedDict, Counter
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

features = [
    ("Public awareness (no login)", "Public awareness site", "Marketing/education homepage anyone can visit without signing in", "Prototyped (UI)"),
    ("Public awareness (no login)", "Consent education centre", "Structured lessons: basics, enterprise structure, channels, actions, problems", "Prototyped (UI)"),
    ("Public awareness (no login)", "How consent works", "Hierarchy + step-by-step journey + what happens after a report", "Prototyped (UI)"),
    ("Public awareness (no login)", "Public verification tool", "Check a sender / header / enterprise / consent reference before trusting it", "Planned"),
    ("Public awareness (no login)", "Awareness chatbot", "Educational Q&A that explicitly cannot see personal consents", "Prototyped (UI)"),
    ("Public awareness (no login)", "Deep-link consent pages", "Open a specific consent straight from an SMS/WhatsApp/RCS notice", "Planned"),
    ("Public awareness (no login)", "Trust & security page", "Plain-language data-handling and anti-dark-pattern commitments", "Prototyped (UI)"),
    ("Public awareness (no login)", "Pre-login language selection", "Choose language before authenticating; carries through the app", "Prototyped (UI)"),
    ("Authenticated shell & navigation", "Desktop app shell", "Persistent left nav + top bar built for dense desktop use", "Prototyped (UI)"),
    ("Authenticated shell & navigation", "Account block (Claude-style)", "Primary bottom-left account + number switch + profile menu", "Prototyped (UI)"),
    ("Authenticated shell & navigation", "Multi-SIM number switcher", "Switch numbers; each keeps its own consents, reports, activity", "Reuses PWA"),
    ("Authenticated shell & navigation", "Scoped global search", "'Search within my consents' — only records tied to the number", "Prototyped (UI)"),
    ("Authenticated shell & navigation", "Deep-link preservation", "Return the user to the original consent after OTP login", "Reuses PWA"),
    ("My Consents workspace", "3-pane workspace", "Filters/saved views · consent list · detail panel side-by-side", "Prototyped (UI)"),
    ("My Consents workspace", "Saved views", "System views (can call me, no-expiry, WhatsApp-on-calls-off…)", "Prototyped (UI)"),
    ("My Consents workspace", "User-created saved views", "Let users persist their own filter combinations", "Planned"),
    ("My Consents workspace", "Grouping & advanced filters", "Group by enterprise/brand/LOB/industry/status/channel/date", "Prototyped (UI)"),
    ("My Consents workspace", "Rich consent detail", "Identity, permission, origin/evidence, lifecycle, actions in one panel", "Prototyped (UI)"),
    ("My Consents workspace", "Expanded status model", "Claimed, expired, reported, response-received, resolved (beyond active/pending/revoked)", "Planned"),
    ("My Consents workspace", "Bulk actions + impact preview", "Select many; preview affected records before applying", "Planned"),
    ("My Consents workspace", "Step-up auth for bulk", "Re-verify identity before high-impact bulk changes", "Planned"),
    ("My Consents workspace", "Channel / time / frequency editor", "Edit permitted channels, quiet hours and caps per consent", "Planned"),
    ("Needs My Review", "Review queue", "One place for pending requests, claims, expiring & purpose changes", "Prototyped (UI)"),
    ("Needs My Review", "Claimed-consent review", "Per-enterprise review with 'why it appears'; never bulk-approved", "Prototyped (UI)"),
    ("Needs My Review", "Evidence viewer", "Inspect enterprise-submitted proof for a claimed consent", "Planned"),
    ("Reporting & complaints", "Reported Consents Centre", "Dedicated workspace for everything you've flagged", "Prototyped (UI)"),
    ("Reporting & complaints", "Guided report flow", "Consent vs communication → reason → outcome → permission handling", "Prototyped (UI)"),
    ("Reporting & complaints", "Permission-during-report choice", "Report & revoke / report only / report & suspend", "Prototyped (UI)"),
    ("Reporting & complaints", "Reports & complaints tracking", "Status workflow, escalation, resolution history", "Prototyped (UI)"),
    ("Reporting & complaints", "Prefilled data + attachments", "Auto-attach consent context; add screenshots/notes/evidence", "Planned"),
    ("Communication preferences", "Global preferences + quiet hours", "Channels, days, frequency and do-not-disturb windows", "Prototyped (UI)"),
    ("Communication preferences", "Industry-level rules", "Different rules per industry (e.g. block real-estate promos)", "Prototyped (UI)"),
    ("Communication preferences", "Enterprise / brand overrides", "Allow a specific brand to override a broader block", "Prototyped (UI)"),
    ("Communication preferences", "Rule precedence model", "Documented order: user → industry → enterprise → brand → LOB", "Prototyped (UI)"),
    ("Communication preferences", "Impact preview before save", "'This affects 14 consents across 9 enterprises' before committing", "Prototyped (UI)"),
    ("Activity & receipts", "Consent ledger", "Full event history with actor, state change, channel, reference", "Prototyped (UI)"),
    ("Activity & receipts", "Ledger filters", "Filter by actor, action, enterprise, date, channel", "Prototyped (UI)"),
    ("Activity & receipts", "Receipts", "Human-readable receipt for every approval/revoke/report/change", "Prototyped (UI)"),
    ("Activity & receipts", "Machine-readable export", "Structured export of ledger/receipts where APIs allow", "Planned"),
    ("Connected apps (AI / MCP)", "Connected-app management", "See and control assistants/apps linked to the wallet", "Prototyped (UI)"),
    ("Connected apps (AI / MCP)", "Read / Action / Sensitive model", "Tiered permissions with clear can/cannot per app", "Prototyped (UI)"),
    ("Connected apps (AI / MCP)", "Per-app cards + disconnect", "Last used, recent actions, one-click revoke access", "Prototyped (UI)"),
    ("Connected apps (AI / MCP)", "Sensitive-action confirmation", "Explicit transaction confirmation for sensitive scopes", "Planned"),
    ("Discover", "Separate opt-in surface", "Voluntary brand discovery, kept out of My Consents", "Prototyped (UI)"),
    ("Discover", "Distinct discover search", "'Search brands to hear from' — never mixed with consent search", "Prototyped (UI)"),
    ("Discover", "New-consent creation flow", "Full terms shown, no channels preselected, explicit confirm + receipt", "Prototyped (UI)"),
    ("Discover", "Sponsored labelling", "Clearly labelled sponsored results, separate from verification", "Prototyped (UI)"),
    ("Consent Assistant (AI)", "Authenticated assistant", "Ask about your own consents ('who can call me?')", "Planned"),
    ("Consent Assistant (AI)", "Assistant action flow", "Interpret → preview → confirm → step-up → execute → receipt", "Planned"),
    ("Notifications", "Notification centre", "Reviews, reports, security and connected-app events in one feed", "Prototyped (UI)"),
    ("Notifications", "Notification preferences", "Per-category controls; security alerts can't be fully disabled", "Prototyped (UI)"),
    ("Account, security & session", "Profile", "Name, numbers, language, install — desktop-optimised", "Reuses PWA"),
    ("Account, security & session", "Shared-device mode", "Shorter sessions, extra masking, prominent sign-out", "Planned"),
    ("Account, security & session", "Session management", "See active sessions; sign out of all other devices", "Planned"),
    ("Account, security & session", "Re-verify / step-up", "OTP re-check before sensitive actions", "Planned"),
    ("Cross-cutting", "Adaptive responsive design", "Dense desktop, usable tablet, existing mobile PWA preserved", "Prototyped (UI)"),
    ("Cross-cutting", "Accessibility", "Keyboard, focus management, non-colour status, reduced motion", "Planned"),
    ("Cross-cutting", "Localisation extension", "Transliterated search, original+translated wording, audio", "Planned"),
    ("Cross-cutting", "Analytics instrumentation", "Measure comprehension & task completion, not just opt-in", "Planned"),
    ("Cross-cutting", "Concurrency handling", "Version checks, conflict prompts, safe retries, partial-failure results", "Planned"),
]

wb = Workbook()
ws = wb.active
ws.title = "All Features"

headers = ["#", "Area", "Feature", "What it adds", "Status"]
header_fill = PatternFill("solid", fgColor="2742F0")
header_font = Font(bold=True, color="FFFFFF")
thin = Border(
    left=Side(style="thin", color="DFE4F3"),
    right=Side(style="thin", color="DFE4F3"),
    top=Side(style="thin", color="DFE4F3"),
    bottom=Side(style="thin", color="DFE4F3"),
)
wrap = Alignment(wrap_text=True, vertical="top")
status_fills = {
    "Prototyped (UI)": PatternFill("solid", fgColor="DCFCE7"),
    "Reuses PWA": PatternFill("solid", fgColor="DBEAFE"),
    "Planned": PatternFill("solid", fgColor="FEF3C7"),
}

for col, h in enumerate(headers, 1):
    cell = ws.cell(1, col, h)
    cell.fill = header_fill
    cell.font = header_font
    cell.alignment = Alignment(vertical="center")

for i, (area, name, adds, status) in enumerate(features, 1):
    row = [i, area, name, adds, status]
    for col, val in enumerate(row, 1):
        cell = ws.cell(i + 1, col, val)
        cell.border = thin
        cell.alignment = wrap
        if col == 5:
            cell.fill = status_fills.get(status, PatternFill())

ws.column_dimensions["A"].width = 5
ws.column_dimensions["B"].width = 34
ws.column_dimensions["C"].width = 36
ws.column_dimensions["D"].width = 72
ws.column_dimensions["E"].width = 16
ws.auto_filter.ref = f"A1:E{len(features) + 1}"
ws.freeze_panes = "A2"
ws.row_dimensions[1].height = 22

# Summary by Area
ws2 = wb.create_sheet("Summary by Area")
areas: OrderedDict[str, Counter] = OrderedDict()
for area, name, adds, status in features:
    areas.setdefault(area, Counter())
    areas[area][status] += 1
    areas[area]["Total"] += 1

sum_headers = ["Area", "Prototyped (UI)", "Reuses PWA", "Planned", "Total"]
for col, h in enumerate(sum_headers, 1):
    cell = ws2.cell(1, col, h)
    cell.fill = header_fill
    cell.font = header_font

for r, (area, counts) in enumerate(areas.items(), 2):
    ws2.cell(r, 1, area).border = thin
    for c, key in enumerate(["Prototyped (UI)", "Reuses PWA", "Planned", "Total"], 2):
        cell = ws2.cell(r, c, counts.get(key, 0))
        cell.border = thin
        cell.alignment = Alignment(horizontal="center")

tr = len(areas) + 2
ws2.cell(tr, 1, "TOTAL").font = Font(bold=True)
for c, key in enumerate(["Prototyped (UI)", "Reuses PWA", "Planned", "Total"], 2):
    cell = ws2.cell(tr, c, sum(areas[a].get(key, 0) for a in areas))
    cell.font = Font(bold=True)
    cell.alignment = Alignment(horizontal="center")

ws2.column_dimensions["A"].width = 36
for col in range(2, 6):
    ws2.column_dimensions[get_column_letter(col)].width = 16
ws2.freeze_panes = "A2"

# Legend
ws3 = wb.create_sheet("Legend")
ws3["A1"] = "Status"
ws3["B1"] = "Meaning"
ws3["A1"].fill = header_fill
ws3["B1"].fill = header_fill
ws3["A1"].font = header_font
ws3["B1"].font = header_font
legend = [
    ("Prototyped (UI)", "Screens exist in the current build, driven by mock data. Backend wiring pending."),
    ("Reuses PWA", "Extends a capability the mobile PWA already has."),
    ("Planned", "Specified and designed for, but not yet built or only stubbed."),
]
for i, (s, m) in enumerate(legend, 2):
    ws3.cell(i, 1, s).fill = status_fills[s]
    ws3.cell(i, 2, m).alignment = wrap
ws3.column_dimensions["A"].width = 18
ws3.column_dimensions["B"].width = 80
ws3["A6"] = "Note"
ws3["B6"] = (
    "These are additional features the desktop web Consent Wallet adds on top of the existing "
    "mobile PWA. Source: Master Implementation Prompt + current build inventory."
)
ws3["B6"].alignment = wrap

out = r"C:\Users\VenkataAnudeepArikat\Documents\GitHub\pwa-walkthrough\Web-App-Additional-Features.xlsx"
wb.save(out)
print(out)
print(f"Rows: {len(features)}")
