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

## Follow-up color adjustment

A later commit changed only the original fee text colors:

- DoorDash: `#8a8a8a` → `#707070`
- Instacart: `#72767E` → `#6C6C7F`

All other brand values remained as originally mapped.
