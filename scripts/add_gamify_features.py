from copy import copy
from openpyxl import load_workbook
from openpyxl.styles import Alignment

path = r"C:\Users\VenkataAnudeepArikat\Downloads\Web-App-Additional-Features.xlsx"
wb = load_workbook(path)
ws = wb["All Features"]

AREA = "Consent health & engagement"
new_rows = [
    ("Consent Health Score", "A transparent 0-100 score for how relevant and well-managed the wallet is; rewards hygiene, not raw opt-ins"),
    ("Relevance insights", "Split consents into Engaged / Quiet / Dormant so users see which are actually worth keeping"),
    ("Smart recommendations", "Dismissible nudges (review dormant, check unverified senders, clear unreviewed claims) that route to an explicit decision"),
    ("Review streaks & weekly check-in", "Rewards the habit of reviewing consents weekly; missing a week resets silently, no guilt notifications"),
    ("Milestones & badges", "One-time positive acknowledgements for good hygiene (first cleanup, all caught up, verified-only, preferences set)"),
    ("Setup checklist", "Guided first-run steps (verify number, language, quiet hours, review claims) that ramp the initial score"),
    ("Monthly value digest", "Positive monthly summary framing the value received: messages blocked, relevant brands kept, claims reviewed"),
    ("'Worth keeping' signals", "Inline engagement context on consent detail and Discover so relevance is visible at the point of decision"),
]

# Find the last populated row in column A
last_row = ws.max_row
while last_row > 1 and ws.cell(last_row, 1).value in (None, ""):
    last_row -= 1

# Next sequential number
last_num = 0
for r in range(2, last_row + 1):
    v = ws.cell(r, 1).value
    if isinstance(v, int):
        last_num = max(last_num, v)
    elif isinstance(v, str) and v.strip().isdigit():
        last_num = max(last_num, int(v.strip()))

# Copy styling from an existing data row (row 2)
template_row = 2
styles = [copy(ws.cell(template_row, c)._style) for c in range(1, 5)]

start = last_row + 1
for i, (name, adds) in enumerate(new_rows):
    r = start + i
    values = [last_num + 1 + i, AREA, name, adds]
    for c, val in enumerate(values, 1):
        cell = ws.cell(r, c, val)
        cell._style = styles[c - 1]
        cell.alignment = Alignment(wrap_text=True, vertical="top")

# Keep auto-filter covering the new rows
ws.auto_filter.ref = f"A1:D{start + len(new_rows) - 1}"

wb.save(path)
print(f"Added {len(new_rows)} rows under '{AREA}'.")
print(f"New numbering: {last_num + 1}..{last_num + len(new_rows)}")
print(f"Sheet now ends at row {start + len(new_rows) - 1}")
