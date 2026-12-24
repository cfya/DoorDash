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

Automated checks all pass: 28 contrast checks, 566 text-size checks, 246 phone checks, 102 touch checks and 164 fee-wording checks. The 82 banners are the 40 export carts for both brands, plus one synthetic test cart.

### Before and after

| Check | Before | After |
| --- | --- | --- |
| Tag contrast, DoorDash (`#FF3008` on `#FFF3F0`) | 3.40:1, fail | `#D42400`: 4.77:1, pass |
| Tag contrast, Instacart (`#FF7009` on `#FAF1E5`) | 2.48:1, fail | `#B94D00`: 4.55:1, pass |
| Button font size (both brands) | 13.33px (browser default), fail | 14px, pass |
| Closest contrast pass (DoorDash button, white on `#EB1700`) | 4.51:1 | 4.51:1 (unchanged) |
| Higher membership price | Shown as "No change", hid the higher price | Reads "Membership price $5.49, regular price $4.99" (tested with TEST-HIGHER) |
| Phone and touch | Pass | Pass |

The tag colors are the lightest versions found that pass. They are proposals for the brand team to approve, not final brand colors. The Instacart margin is small (4.55:1); a slightly darker shade would give more room.

`--banner-accent` also sets the banner border, so the border darkens with the tag.

## Sign-off

Status: **automated checks pass; not ready to ship yet.** Three things still need a person: approving the tag colors, a screen-reader pass, and a check on a real phone.

### Covered

- Both brands (DoorDash, Instacart), all 40 carts from the export, both membership states.
- A synthetic test cart for a membership price above the original.
- WCAG AA contrast for each text element, computed from rendered colors.
- Minimum text sizes (this threshold is set in this README).
- Phone widths of 320, 360 and 390px: no overflow, and each fee value on one line.
- 24 x 24 px minimum for the button (WCAG 2.5.8 AA).
- Fee wording for every fee row, including the higher-price case.

### Open items

| # | Item | Owner |
| --- | --- | --- |
| 1 | Approve the proposed tag colors (`#D42400` DoorDash, `#B94D00` Instacart) or pick others. These change the brand stylesheets and are not yet merged. | TBD |
| 2 | Screen-reader pass on the hand-check cart (`DoorDashCart06`), plus the "Was ... now ...", "No change with membership" and "Membership price ..., regular price ..." copy. | TBD |
| 3 | Check on a real phone, not headless Chrome. | TBD |
| 4 | Confirm the higher-price copy ("Membership price $Y, regular price $X") and that showing only the membership price is what shoppers should see. | TBD |

### Limits

- Headless Chrome, not a real device.
- The fee-wording check reads the text in the DOM. It doesn't test how a screen reader pronounces it.
- The higher-price test uses a made-up cart, not a real shopper cart.

### Results workbook

[MembershipSavingsBanner_QA.xlsx](https://github.com/cfya/DoorDash/blob/main/qa/MembershipSavingsBanner_QA.xlsx)
