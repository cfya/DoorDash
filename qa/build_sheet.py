import json, re, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

HERE = os.path.dirname(os.path.abspath(__file__))
measured = json.load(open(os.path.join(HERE, 'measured.json')))
fixtures = {f['id']: f for f in json.load(open(os.path.join(HERE, 'fixtures.json')))}

def rgb(s):
    return [float(x) for x in re.findall(r'[\d.]+', s)][:3]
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
    return '#%02X%02X%02X' % tuple(round(x) for x in rgb(s))
def price(x):
    return 'Free' if x == 0 else f'${x:.2f}'
def expected_wording(fee):
    if fee['membershipPrice'] < fee['originalPrice']:
        return f"Was {price(fee['originalPrice'])} now {price(fee['membershipPrice'])}"
    if fee['membershipPrice'] > fee['originalPrice']:
        return f"Membership price {price(fee['membershipPrice'])}, regular price {price(fee['originalPrice'])}"
    return f"No change with membership: {price(fee['originalPrice'])}"

ELEMENTS = [
    ('tag', 'Tag (DashPass+ / Instacart+)'),
    ('headline', 'Headline'),
    ('body', 'Body copy'),
    ('label', 'Fee label'),
    ('original', 'Struck-out original fee'),
    ('newPrice', 'New fee (or Free)'),
    ('note', 'Member note'),
    ('cta', 'Join / Try button'),
]
MIN_SIZE = {'tag': 12, 'note': 12, 'headline': 18}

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
def colour(ws, col_idx):
    for row in ws.iter_rows(min_row=2):
        c = row[col_idx]
        if isinstance(c.value, str) and c.value.startswith('PASS'): c.fill = passf
        if isinstance(c.value, str) and c.value.startswith('FAIL'): c.fill = failf

ws = wb.active; ws.title = 'Read me'
notes = [
 ['MembershipSavingsBanner QA: DoorDash and Instacart'],
 [''],
 ['Source', 'Banner markup from MembershipSavingsBanner.tsx, rendered in Chrome with doordash.css, instacart.css and MembershipSavingsBanner.css.'],
 ['Combinations', 'All 40 carts in data/checkout_carts_export.csv, each rendered for both brands = 80 banners, plus one synthetic test cart (TEST-HIGHER, membership price above original) for both brands = 82 banners. Each cart has one membership state.'],
 ['Phone widths', '320px, 360px and 390px viewports = 246 banner checks.'],
 ['Contrast rule', 'WCAG 2.x AA: 4.5:1 for normal text; 3:1 for large text (24px+, or 18.66px+ at weight 700+). Weights here are 400/500, so all text is normal text.'],
 ['Size rule (this sheet)', 'Tag and member note: 12px minimum. Headline: 18px. Body, fee labels, prices and button: 14px minimum. Button text uses 13.33px browser default unless set.'],
 ['Touch rule', 'WCAG 2.5.8 AA: pointer targets at least 24 x 24 CSS px.'],
 ['Phone rule', 'Pass when the banner and each fee row fit the viewport width with no horizontal overflow, and each fee value is on one line.'],
 ['Fee wording rule', 'Pass when a fee row reads exactly "Was $X now Y" (reduced, Free when Y is $0), "No change with membership: $X" (unchanged), or "Membership price $Y, regular price $X" (membership price above the original). Checked from the text the browser renders, including hidden screen-reader text.'],
 ['Caveat', 'Measurements come from headless Chrome, not a device. Screen-reader output was not tested by a person or a screen reader.'],
]
for r in notes: ws.append(r)
ws['A1'].font = Font(bold=True, size=13)
for r in range(3, 13): ws.cell(r, 1).font = Font(bold=True)
ws.column_dimensions['A'].width = 24; ws.column_dimensions['B'].width = 110
for row in ws.iter_rows(min_row=3):
    for c in row: c.alignment = Alignment(wrap_text=True, vertical='top')

ws = wb.create_sheet('1 Contrast AA')
header(ws, ['Brand', 'Membership state', 'Element', 'Text colour', 'Background', 'Ratio', 'Required', 'Result'])
seen = set()
for m in measured:
    if m['width'] != 360: continue
    brand, status, _ = m['id'].split('|')
    for key, label in ELEMENTS:
        el = m.get(key)
        if not el: continue
        k = (brand, status, key)
        if k in seen: continue
        seen.add(k)
        r = ratio(el['color'], el['bg'])
        ws.append([brand, status, label, hexs(el['color']), hexs(el['bg']), round(r, 2), '4.5:1', 'PASS' if r >= 4.5 else 'FAIL'])
colour(ws, 7); autosize(ws)

ws = wb.create_sheet('2 Text size')
header(ws, ['Brand', 'Membership state', 'Cart', 'Element', 'Font size (px)', 'Font weight', 'Minimum (px)', 'Result'])
for m in measured:
    if m['width'] != 360: continue
    brand, status, cart = m['id'].split('|')
    for key, label in ELEMENTS:
        el = m.get(key)
        if not el: continue
        mn = MIN_SIZE.get(key, 14)
        ws.append([brand, status, cart, label, el['fontSize'], el['fontWeight'], mn, 'PASS' if el['fontSize'] >= mn else 'FAIL'])
colour(ws, 7); autosize(ws)

ws = wb.create_sheet('3 Phone screen')
header(ws, ['Brand', 'Membership state', 'Cart', 'Viewport (px)', 'Banner width (px)', 'Banner overflow', 'Fee rows overflow', 'Values on one line', 'Result'])
for m in measured:
    brand, status, cart = m['id'].split('|')
    row_over = any(r['overflow'] for r in m['rows'])
    inside = all(r['kidsInside'] for r in m['rows'])
    one_line = all(r['valueHeight'] <= 22 for r in m['rows'])
    ok = (not m['sectionOverflow']) and (not row_over) and inside and one_line
    ws.append([brand, status, cart, m['width'], round(m['sectionW'], 1), 'FAIL' if m['sectionOverflow'] else 'no', 'FAIL' if row_over else 'no', 'yes' if one_line else 'no', 'PASS' if ok else 'FAIL'])
colour(ws, 8); autosize(ws)

ws = wb.create_sheet('4 Touch target 24px')
header(ws, ['Brand', 'Membership state', 'Cart', 'Viewport (px)', 'Button width (px)', 'Button height (px)', 'Minimum (px)', 'Result'])
for m in measured:
    if not m['cta']: continue
    brand, status, cart = m['id'].split('|')
    c = m['cta']
    ws.append([brand, status, cart, m['width'], round(c['w'], 1), round(c['h'], 1), 24, 'PASS' if c['w'] >= 24 and c['h'] >= 24 else 'FAIL'])
colour(ws, 7); autosize(ws)

ws = wb.create_sheet('5 Fee wording')
header(ws, ['Brand', 'Membership state', 'Cart', 'Fee', 'Expected wording', 'Shown wording', 'Result'])
for m in measured:
    if m['width'] != 360: continue
    brand, status, cart = m['id'].split('|')
    fees = fixtures[m['id']]['fees']
    for i, row in enumerate(m['rows']):
        exp = expected_wording(fees[i])
        shown = row['value']
        ws.append([brand, status, cart, row['label'], exp, shown, 'PASS' if shown == exp else 'FAIL'])
colour(ws, 6); autosize(ws)

wb.save(os.path.join(HERE, 'MembershipSavingsBanner_QA.xlsx'))
print('saved')
