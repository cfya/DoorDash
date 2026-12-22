# DoorDash & Instacart Brand CSS

This repository contains the brand-specific CSS custom properties for the Checkout Membership Banner, based on the original Figma / Tokens Studio source of truth (exported 2026-12-03).

## Original prompt from the previous ChatGPT conversation

The exact instruction recoverable from the conversation was:

> make the css of both brands from the original source of truth

The user explicitly clarified that the CSS should use the original source-of-truth tokens, not the later revised color table.

The original conversation also established these shared semantic token names:

- `banner-background`
- `banner-text`
- `banner-heading`
- `banner-accent`
- `fee-original-text`
- `fee-new-text`
- `cta-background`
- `cta-text`

## Original source-of-truth values

DoorDash used flat `$value` tokens in the Tokens Studio export:

| Semantic variable | Original value |
| --- | --- |
| `banner-background` | `#fff3f0` |
| `banner-text` | `#191919` |
| `banner-heading` | `#0d0d0d` |
| `banner-accent` | `#ff3008` |
| `fee-original-text` | `#8a8a8a` |
| `fee-new-text` | `#00832d` |
| `cta-background` | `#eb1700` |
| `cta-text` | `#ffffff` |

Instacart used nested `value` tokens in the Tokens Studio export:

| Semantic variable | Original value |
| --- | --- |
| `banner-background` | `#FAF1E5` |
| `banner-text` | `#343538` |
| `banner-heading` | `#003D29` |
| `banner-accent` | `#FF7009FF` |
| `fee-original-text` | `#72767E` |
| `fee-new-text` | `#0E6B3B` |
| `cta-background` | `#003D29` |
| `cta-text` | `#FFFFFF` |

> Note: The original Instacart accent token was `#FF7009FF`; the CSS uses the equivalent opaque hex color `#FF7009`.

## Files

- [`doordash.css`](./doordash.css) — DoorDash brand variables.
- [`instacart.css`](./instacart.css) — Instacart brand variables.
- [`MembershipSavingsBanner.tsx`](./MembershipSavingsBanner.tsx) — one banner component for both brands.
- [`MembershipSavingsBanner.css`](./MembershipSavingsBanner.css) — layout styles that read the shared variables.

## MembershipSavingsBanner

This merges the two legacy banner components (DoorDash DashPass and Instacart+) into one component. The legacy TSX file was removed; it remains in git history.

### Inputs

- `brand`: `"doordash" | "instacart"`. Sets `data-brand`, which selects the matching variable block.
- `membershipStatus`: `"member" | "non-member"`.
- `fees`: `{ type: "delivery" | "service", originalPrice, membershipPrice }[]`.
- `ctaLabel` (optional), `onJoin` (optional).

### Decisions

- Tags are `DashPass+` and `Instacart+`. Brand copy lives in one lookup, `BRAND_COPY`.
- Struck-out original fees are kept for both brands, with a screen-reader "Was" prefix.
- A $0 fee shows as "Free" for both brands (accessibility).
- Savings are the sum of `max(originalPrice - membershipPrice, 0)` across fees.
- Colors come only from CSS variables, never hex values in the component.

### Prompt excerpt

> Merge the DoorDash and Instacart membership banners into one `MembershipSavingsBanner`. Keep the member and non-member states, the struck-out fees, and the savings headline. Use `Pass+` tags (`DashPass+`, `Instacart+`). Show $0 as "Free". Colors come from the shared variable names. Delete both legacy components.

### Checks

- [ ] Both brands render from one component (`brand` switches tag, CTA and colors)
- [ ] Non-member state shows the join CTA; member state shows the applied note
- [ ] Struck-out fees render with the original price and a "Was" prefix for screen readers
- [ ] $0 fees render as "Free"
- [ ] No hex values in `MembershipSavingsBanner.css` or the component
- [ ] Visual check in both brands and a screen reader pass (not yet run)

## Follow-up color adjustment

A later commit changed only the original fee text colors:

- DoorDash: `#8a8a8a` → `#707070`
- Instacart: `#72767E` → `#6C6C7F`

All other brand values remained as originally mapped.
