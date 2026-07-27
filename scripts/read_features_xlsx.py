from openpyxl import load_workbook

path = r"C:\Users\VenkataAnudeepArikat\Downloads\Web-App-Additional-Features.xlsx"
wb = load_workbook(path, data_only=True)
for ws in wb.worksheets:
    print("=" * 80)
    print("SHEET:", ws.title, f"({ws.max_row} rows x {ws.max_column} cols)")
    print("=" * 80)
    for row in ws.iter_rows(values_only=True):
        cells = ["" if c is None else str(c) for c in row]
        if any(cells):
            print(" | ".join(cells))
    print()
