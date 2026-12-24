# Membership banner QA

Checks the `MembershipSavingsBanner` for both brands (DoorDash, Instacart) in both membership states, using four fee sets from `data/checkout_carts_export.csv`.

## Files

- `entry.tsx`: renders all 16 banner combinations (2 brands x 2 states x 4 carts) to markup.
- `measure.js`: opens the markup in headless Chrome at 320, 360 and 390px and measures text, colors, sizes, overflow and the button.
- `build_sheet.py`: turns the measurements into the workbook.
- `MembershipSavingsBanner_QA.xlsx`: the results. Tabs: Read me, 1 Contrast AA, 2 Text size, 3 Phone screen, 4 Touch target 24px.

## Run

Needs the project's dependencies, Google Chrome at `/usr/bin/google-chrome`, and Python with openpyxl.

```sh
cd qa
# 1. render markup (bundle the component first, then run it)
../node_modules/.bin/esbuild entry.tsx --bundle --platform=node --jsx=transform --jsx-factory=React.createElement --loader:.css=empty --external:react --external:react-dom --outfile=render.cjs
NODE_PATH=../node_modules node render.cjs > fixtures.json
# 2. measure in Chrome
node measure.js
# 3. build the workbook
python3 build_sheet.py
```

## Rules used

- Contrast: WCAG AA, 4.5:1 for normal text.
- Text size: tag and member note 12px minimum; headline 18px; body, labels, prices and button 14px minimum (this threshold is set here, not by WCAG).
- Phone: pass when nothing overflows at 320, 360 and 390px and each fee value stays on one line.
- Touch: pass when the button is at least 24 x 24 CSS px (WCAG 2.5.8 AA).

## Results (current)

- Contrast: the tag fails on both brands (DoorDash about 3.4:1, Instacart about 2.5:1). The closest pass is the DoorDash button at 4.5113:1.
- Text size: the join and try buttons render at 13.33px (browser default) and fail the 14px rule.
- Phone and touch: all pass.

## Limits

- Four carts, not all 40.
- Headless Chrome, not a device.
- No screen-reader test.

## Sign-off

Status: **not ready to ship.** The tag fails contrast on both brands, and the open items below need a decision or a test first.

### Covered

- Both brands (DoorDash, Instacart) in both membership states (member, non-member).
- Four carts from the export: Cart-01, Cart-23, Cart-06, Cart-16. This is 4 of 40.
- WCAG AA contrast for each text element, computed from rendered colors.
- Minimum text sizes (this threshold is set in this README).
- Phone widths of 320, 360 and 390px: no overflow, and each fee value on one line.
- 24 x 24 px minimum for the button (WCAG 2.5.8 AA).

### Open items

| # | Item | Owner |
| --- | --- | --- |
| 1 | Tag contrast fails on both brands (DoorDash about 3.4:1, Instacart about 2.5:1). Needs a darker tag color. This is a brand decision. | TBD |
| 2 | Join and try buttons render at 13.33px, below the 14px rule. Set `font-size: 14px` on the button. | TBD |
| 3 | Run the other 36 carts through the same checks. | TBD |
| 4 | Screen-reader pass on "Was ... now ..." and "No change with membership" copy. | TBD |
| 5 | Check on a real phone, not headless Chrome. | TBD |
| 6 | A membership price above the original is shown as "No change" and hides the higher price. Decide the copy and add a case. | TBD |

### Results workbook

[MembershipSavingsBanner_QA.xlsx](https://github.com/cfya/DoorDash/blob/main/qa/MembershipSavingsBanner_QA.xlsx)
