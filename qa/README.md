# Membership banner QA

Checks `MembershipSavingsBanner` for both brands (DoorDash, Instacart) across all 40 carts in `data/checkout_carts_export.csv`. Each cart is rendered once per brand, giving 80 banners, and each is measured at 320, 360 and 390px.

## Files

- `entry.tsx`: reads the CSV and renders all 80 banners to markup.
- `measure.js`: opens the markup in headless Chrome and measures text, colors, sizes, overflow, the button and each fee row's text.
- `build_sheet.py`: turns the measurements into the workbook.
- `MembershipSavingsBanner_QA.xlsx`: the results. Tabs: Read me, 1 Contrast AA, 2 Text size, 3 Phone screen, 4 Touch target 24px, 5 Fee wording.

Generated files (`render.cjs`, `fixtures.json`, `measured.json`) are ignored by git.

## Run

Needs the project's dependencies, Google Chrome at `/usr/bin/google-chrome`, and Python with openpyxl.

```sh
cd qa
# 1. render markup for every cart in the CSV
../node_modules/.bin/esbuild entry.tsx --bundle --platform=node --jsx=transform --jsx-factory=React.createElement --loader:.css=empty --external:react --external:react-dom --outfile=render.cjs
NODE_PATH=../node_modules node render.cjs > fixtures.json
# 2. measure in Chrome
node measure.js
# 3. build the workbook
python3 build_sheet.py
```

## Rules used

- Contrast: WCAG AA, 4.5:1 for normal text.
- Text size: tag and member note 12px minimum; headline 18px; body, labels, prices and button 14px minimum. The 14px threshold is set here, not by WCAG.
- Phone: pass when nothing overflows at 320, 360 and 390px and each fee value stays on one line.
- Touch: pass when the button is at least 24 x 24 CSS px (WCAG 2.5.8 AA).
- Fee wording: a reduced fee must read "Was $X now Y" (Free when Y is $0). An unchanged fee must read "No change with membership: $X". The check compares the text the browser renders, including screen-reader-only text.

## Hand check

One cart preview for a person to check by hand: **`DoorDashCart06`** (Cart-06, non-member). It has an unchanged $0 delivery fee next to a reduced service fee, so both wording rules appear in one banner.

A screen reader should read the banner in this order:

1. Tag: "DashPass+"
2. Headline: "Save $2.59 with membership"
3. Body: "Members get free delivery and lower service fees."
4. Delivery fee row: "Delivery fee, No change with membership: Free"
5. Service fee row: "Service fee, Was $3.88 now $1.29"
6. Button: "Try DashPass free"

The automated fee-wording check confirms the text. The hand check confirms that a screen reader announces it the same way.

## Results (current)

- **Contrast:** the tag fails on both brands (DoorDash about 3.4:1, Instacart about 2.5:1). The closest pass is the DoorDash button at 4.5113:1, which is only 0.0113 above the line.
- **Text size:** the join and try buttons render at 13.33px (browser default) and fail the 14px rule. That's 32 banners: 16 non-member carts × 2 brands.
- **Phone:** all 240 checks pass. Nothing overflows and every fee value stays on one line.
- **Touch:** all 96 button checks pass.
- **Fee wording:** all 160 fee rows read as expected.

## Sign-off

Status: **not ready to ship.** The tag fails contrast on both brands, and the buttons are below the text-size rule.

### Covered

- Both brands (DoorDash, Instacart), all 40 carts from the export, both membership states.
- WCAG AA contrast for each text element, computed from rendered colors.
- Minimum text sizes (this threshold is set in this README).
- Phone widths of 320, 360 and 390px: no overflow, and each fee value on one line.
- 24 x 24 px minimum for the button (WCAG 2.5.8 AA).
- Fee wording for every fee row, checked against the expected sentence.

### Open items

| # | Item | Owner |
| --- | --- | --- |
| 1 | Tag contrast fails on both brands (DoorDash about 3.4:1, Instacart about 2.5:1). Needs a darker tag color. This is a brand decision. | TBD |
| 2 | Join and try buttons render at 13.33px, below the 14px rule (32 banners). Set `font-size: 14px` on the button. | TBD |
| 3 | Screen-reader pass on the hand-check cart (`DoorDashCart06`), plus the "Was ... now ..." and "No change with membership" copy in general. | TBD |
| 4 | Check on a real phone, not headless Chrome. | TBD |
| 5 | A membership price above the original is shown as "No change" and hides the higher price. Decide the copy and add a case. | TBD |

### Limits

- Headless Chrome, not a real device.
- The fee-wording check reads the text in the DOM. It doesn't test how a screen reader pronounces it.

### Results workbook

[MembershipSavingsBanner_QA.xlsx](https://github.com/cfya/DoorDash/blob/main/qa/MembershipSavingsBanner_QA.xlsx)
