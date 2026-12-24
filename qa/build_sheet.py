import json, re
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

measured = json.load(open('measured.json'))
fixtures = json.load(open('fixtures.json'))
meta = {f['id']: f for f in fixtures}

def rgb(s):
    n = [float(x) for x in re.findall(r'[\d.]+', s)][:3]
    return n
def lum(c):
    out = []
    for v in c:
        v = v / 255
        out.append(v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * out[0] + 0.7152 * out[1] + 0.0722 * out[2]
def ratio(fg, bg):
    a, b = sorted([lum(rgb(fg)), lum(rgb(bg))], reverse=True)
    return (a + 0.05) / (b + 0.05)
def hexs(s):
    c = rgb(s); return '#%02X%02X%02X' % tuple(round(x) for x in c)

ELEMENTS = [
    ('tag', 'Tag (DashPass+ / Instacart+)', 'text'),
    ('headline', 'Headline', 'text'),
    ('body', 'Body copy', 'text'),
    ('label', 'Fee label', 'text'),
    ('original', 'Struck-out original fee', 'text'),
    ('newPrice', 'New fee (or Free)', 'text'),
    ('note', 'Member note', 'text'),
    ('cta', 'Join / Try button', 'button'),
]
# Min size rule used in this sheet (px): body/label/price/CTA 14; tag and note 12.
MIN_SIZE = {'tag': 12, 'note': 12, 'headline': 18}
WEIGHT_400_MIN = 14

wb = Workbook()
hdr = Font(bold=True, color='FFFFFF'); fill = PatternFill('solid', fgColor='3B3B3B')
passf = PatternFill('solid', fgColor='D9F2D9'); failf = PatternFill('solid', fgColor='F7D4D4')
def header(ws, cols):
    ws.append(cols)
    for c in ws[1]:
        c.font = hdr; c.fill = fill; c.alignment = Alignment(wrap_text=True, vertical='top')
def autosize(ws):
    for i, col in enumerate(ws.columns, 1):
        w = max(len(str(c.value or '')) for c in col)
        ws.column_dimensions[get_column_letter(i)].width = min(max(12, w + 2), 60)
    ws.freeze_panes = 'A2'
def colour(ws, col_idx, first=2):
    for row in ws.iter_rows(min_row=first):
        c = row[col_idx]
        if isinstance(c.value, str) and c.value.startswith('PASS'): c.fill = passf
        if isinstance(c.value, str) and c.value.startswith('FAIL'): c.fill = failf

# Sheet 1: Read me
ws = wb.active; ws.title = 'Read me'
notes = [
 ['MembershipSavingsBanner QA: DoorDash and Instacart'],
 [''],
 ['Source', 'Banner markup from MembershipSavingsBanner.tsx, rendered in Chrome (/usr/bin/google-chrome) with doordash.css, instacart.css and MembershipSavingsBanner.css.'],
 ['Combinations', '2 brands x 2 membership states x 4 cart fee sets (Cart-01, Cart-23, Cart-06, Cart-16) = 16 banners.'],
 ['Phone widths', '320px, 360px and 390px viewports = 48 banner checks.'],
 ['Contrast rule', 'WCAG 2.x AA: 4.5:1 for normal text; 3:1 for large text (24px+, or 18.66px+ at weight 700+). Weights here are 400/500, so all text is normal text.'],
 ['Size rule (this sheet)', 'Tag and member note: 12px minimum. Headline: 18px. Body, fee labels, prices and button: 14px minimum. Button text uses 13.33px browser default unless set.'],
 ['Touch rule', 'WCAG 2.5.8 AA: pointer targets at least 24 x 24 CSS px.'],
 ['Phone rule', 'Pass when the banner and each fee row fit the viewport width with no horizontal overflow, and each fee value is on one line.'],
 ['Caveat', 'Measurements come from a headless Chrome render with the stylesheet, not a device. Screen-reader output was not tested here.'],
]
for r in notes: ws.append(r)
ws['A1'].font = Font(bold=True, size=13)
for r in range(3, 11): ws.cell(r, 1).font = Font(bold=True)
ws.column_dimensions['A'].width = 24; ws.column_dimensions['B'].width = 110
for row in ws.iter_rows(min_row=3):
    for c in row: c.alignment = Alignment(wrap_text=True, vertical='top')

# Sheet 2: Contrast (per brand, state, element)
ws = wb.create_sheet('1 Contrast AA')
header(ws, ['Brand', 'Membership state', 'Element', 'Text colour', 'Background', 'Ratio', 'Required', 'Result'])
seen = set()
for m in measured:
    if m['width'] != 360: continue
    f = meta[m['id'] if False else m['id']] if False else None
for m in measured:
    if m['width'] != 360: continue
    brand, status, scen = m['id'].split('|')
    for key, label, kind in ELEMENTS:
        el = m.get(key)
        if not el: continue
        r = ratio(el['color'], el['bg'])
        need = 4.5
        res = 'PASS' if r >= need else 'FAIL'
        k = (brand, status, key)
        if k in seen: continue
        seen.add(k)
        ws.append([brand, status, label, hexs(el['color']), hexs(el['bg']), round(r, 2), '4.5:1', res])
colour(ws, 7)
autosize(ws)

# Sheet 3: Text size
ws = wb.create_sheet('2 Text size')
header(ws, ['Brand', 'Membership state', 'Cart', 'Element', 'Font size (px)', 'Font weight', 'Minimum (px)', 'Result'])
for m in measured:
    if m['width'] != 360: continue
    brand, status, scen = m['id'].split('|')
    for key, label, kind in ELEMENTS:
        el = m.get(key)
        if not el: continue
        mn = MIN_SIZE.get(key, 14)
        res = 'PASS' if el['fontSize'] >= mn else 'FAIL'
        ws.append([brand, status, scen, label, el['fontSize'], el['fontWeight'], mn, res])
colour(ws, 7)
autosize(ws)

# Sheet 4: Phone screen
ws = wb.create_sheet('3 Phone screen')
header(ws, ['Brand', 'Membership state', 'Cart', 'Viewport (px)', 'Banner width (px)', 'Banner overflow', 'Fee rows overflow', 'Values on one line', 'Result'])
for m in measured:
    brand, status, scen = m['id'].split('|')
    row_over = any(r['overflow'] for r in m['rows'])
    inside = all(r['kidsInside'] for r in m['rows'])
    one_line = all(r['valueHeight'] <= 22 for r in m['rows'])
    ok = (not m['sectionOverflow']) and (not row_over) and inside and one_line
    ws.append([brand, status, scen, m['width'], round(m['sectionW'], 1), 'FAIL' if m['sectionOverflow'] else 'no', 'FAIL' if row_over else 'no', 'yes' if one_line else 'no', 'PASS' if ok else 'FAIL'])
colour(ws, 8)
autosize(ws)

# Sheet 5: Touch target
ws = wb.create_sheet('4 Touch target 24px')
header(ws, ['Brand', 'Membership state', 'Cart', 'Viewport (px)', 'Button width (px)', 'Button height (px)', 'Minimum (px)', 'Result'])
for m in measured:
    if not m['cta']: continue
    brand, status, scen = m['id'].split('|')
    c = m['cta']
    ok = c['w'] >= 24 and c['h'] >= 24
    ws.append([brand, status, scen, m['width'], round(c['w'], 1), round(c['h'], 1), 24, 'PASS' if ok else 'FAIL'])
colour(ws, 7)
autosize(ws)

wb.save('MembershipSavingsBanner_QA.xlsx')
print('saved')
