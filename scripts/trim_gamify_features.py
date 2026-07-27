from copy import copy
from openpyxl import load_workbook
from openpyxl.styles import Alignment

path = r"C:\Users\VenkataAnudeepArikat\Downloads\Web-App-Additional-Features.xlsx"
wb = load_workbook(path)
ws = wb["All Features"]

AREA = "Consent health & engagement"

# Delete every existing row for this area (bottom-up to keep indices valid)
for r in range(ws.max_row, 1, -1):
    if ws.cell(r, 2).value == AREA:
        ws.delete_rows(r, 1)

# Recompute last populated row and max number after deletion
last_row = ws.max_row
while last_row > 1 and ws.cell(last_row, 1).value in (None, ""):
    last_row -= 1

last_num = 0
for r in range(2, last_row + 1):
    v = ws.cell(r, 1).value
    if isinstance(v, int):
        last_num = max(last_num, v)
    elif isinstance(v, str) and v.strip().isdigit():
        last_num = max(last_num, int(v.strip()))

keep_rows = [
    ("Consent Health Score", "A transparent 0-100 score for how relevant and well-managed the wallet is; rewards hygiene, not raw opt-ins"),
    ("Setup checklist", "Guided first-run steps (verify number, language, quiet hours, review claims) that ramp the initial score"),
    ("Weekly summary", "Positive weekly recap framing the value received: messages blocked, relevant brands kept, claims reviewed"),
]

styles = [copy(ws.cell(2, c)._style) for c in range(1, 5)]
start = last_row + 1
for i, (name, adds) in enumerate(keep_rows):
    r = start + i
    values = [last_num + 1 + i, AREA, name, adds]
    for c, val in enumerate(values, 1):
        cell = ws.cell(r, c, val)
        cell._style = styles[c - 1]
        cell.alignment = Alignment(wrap_text=True, vertical="top")

ws.auto_filter.ref = f"A1:D{start + len(keep_rows) - 1}"
wb.save(path)
print(f"Kept {len(keep_rows)} rows under '{AREA}': {[n for n, _ in keep_rows]}")
print(f"Numbering: {last_num + 1}..{last_num + len(keep_rows)}; sheet ends at row {start + len(keep_rows) - 1}")
