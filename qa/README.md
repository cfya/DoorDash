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
