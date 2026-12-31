---
name: Turf Notes
description: 競馬についての個人的なメモを書き溜める個人用アプリ。
colors:
  warm-paper: "oklch(95.6% 0.0073 95)"
  paper-surface: "oklch(99.5% 0.0002 95)"
  paper-sunken: "oklch(91.0% 0.0090 95)"
  paper-hover: "oklch(85.1% 0.0090 95)"
  ink: "oklch(20.5% 0.0090 95)"
  ink-secondary: "oklch(34.9% 0.0090 95)"
  ink-tertiary: "oklch(42.2% 0.0090 95)"
  hairline: "oklch(91.0% 0.0090 95)"
  boundary: "oklch(60.0% 0.0090 95)"
  boundary-strong: "oklch(50.7% 0.0090 95)"
  turf-green: "oklch(44.8% 0.1083 151.33)"
  turf-green-hover: "oklch(37.6% 0.0849 151.33)"
  turf-wash: "oklch(94.6% 0.0106 151.33)"
  turf-wash-hover: "oklch(87.5% 0.0461 151.33)"
  turf-border: "oklch(49.7% 0.1160 151.33)"
  on-turf: "oklch(99.5% 0.0002 151.33)"
  brick-red: "oklch(50.0% 0.1823 29.5)"
  brick-red-hover: "oklch(40.9% 0.1411 29.5)"
  brick-wash: "oklch(95.1% 0.0029 29.5)"
  brick-border: "oklch(54.4% 0.1937 29.5)"
  on-brick: "oklch(99.5% 0.0001 29.5)"
  teal-wash: "oklch(95.2% 0.0021 196)"
  teal-ink: "oklch(40.6% 0.0619 196)"
  teal-dot: "oklch(61.8% 0.0793 196)"
  cobalt-wash: "oklch(95.2% 0.0007 264)"
  cobalt-ink: "oklch(40.6% 0.2476 264)"
  cobalt-dot: "oklch(61.8% 0.1542 264)"
  ochre-wash: "oklch(95.2% 0.0011 72)"
  ochre-ink: "oklch(40.6% 0.0779 72)"
  ochre-dot: "oklch(61.8% 0.0998 72)"
  scrim: "oklch(0 0 0 / 0.2)"
typography:
  display:
    fontFamily: "sans-serif"
    fontSize: "clamp(1.1875rem, 1.0652rem + 0.5435vw, 1.5rem)"
    fontWeight: 700
    lineHeight: 1.375
    letterSpacing: "0.05em"
  subhead:
    fontFamily: "sans-serif"
    fontSize: "clamp(1rem, 0.9511rem + 0.2174vw, 1.125rem)"
    fontWeight: 700
    lineHeight: 1.375
    letterSpacing: "0.05em"
  prose:
    fontFamily: "sans-serif"
    fontSize: "clamp(0.9375rem, 0.913rem + 0.1087vw, 1rem)"
    fontWeight: 400
    lineHeight: 2
    letterSpacing: "0.02em"
  ui:
    fontFamily: "sans-serif"
    fontSize: "clamp(0.8125rem, 0.788rem + 0.1087vw, 0.875rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  meta:
    fontFamily: "sans-serif"
    fontSize: "clamp(0.75rem, 0.7255rem + 0.1087vw, 0.8125rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "sans-serif"
    fontSize: "clamp(0.75rem, 0.7255rem + 0.1087vw, 0.8125rem)"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "0.02em"
rounded:
  xs: "4px"
  sm: "8px"
  md: "12px"
  pill: "999px"
spacing:
  page: "clamp(1rem, 4vw, 2rem)"
  hair: "0.125rem"
  xs: "0.25rem"
  sm: "0.375rem"
  md: "0.5rem"
  lg: "0.75rem"
  xl: "1rem"
  2xl: "1.25rem"
  3xl: "1.5rem"
  4xl: "2rem"
  5xl: "3rem"
components:
  button-primary:
    backgroundColor: "{colors.turf-green}"
    textColor: "{colors.on-turf}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.turf-green-hover}"
  button-primary-disabled:
    backgroundColor: "{colors.paper-hover}"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "44px"
  button-outline-hover:
    backgroundColor: "{colors.paper-hover}"
  button-subtle:
    backgroundColor: "{colors.turf-wash}"
    textColor: "{colors.turf-green}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
    height: "44px"
  button-ghost:
    textColor: "{colors.ink-secondary}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "44px"
  button-danger-solid:
    backgroundColor: "{colors.brick-red}"
    textColor: "{colors.on-brick}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "44px"
  field:
    backgroundColor: "{colors.paper-sunken}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "44px"
  chip-horse:
    backgroundColor: "{colors.teal-wash}"
    textColor: "{colors.teal-ink}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  chip-person:
    backgroundColor: "{colors.cobalt-wash}"
    textColor: "{colors.cobalt-ink}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  chip-theme:
    backgroundColor: "{colors.ochre-wash}"
    textColor: "{colors.ochre-ink}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  race-badge:
    backgroundColor: "{colors.turf-wash}"
    textColor: "{colors.turf-green}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  memo-card:
    backgroundColor: "{colors.paper-surface}"
    typography: "{typography.prose}"
    rounded: "{rounded.md}"
    padding: "16px 20px"
  dialog-panel:
    backgroundColor: "{colors.paper-surface}"
    rounded: "{rounded.md}"
    padding: "20px"
  nav-item:
    textColor: "{colors.ink-secondary}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 8px"
    height: "36px"
  nav-item-current:
    backgroundColor: "{colors.turf-wash}"
    textColor: "{colors.turf-green}"
  search-trigger:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink-tertiary}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "44px"
  segmented:
    backgroundColor: "{colors.paper-sunken}"
    rounded: "{rounded.sm}"
    padding: "2px"
  segmented-selected:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.turf-green}"
    typography: "{typography.ui}"
    rounded: "{rounded.xs}"
  menu-item:
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "36px"
---

# Design System: Turf Notes

<!-- impeccable:design-map -->
Name: Turf Notes
Colors: primary: turf-green oklch(44.8% 0.1083 151.33); neutral: warm-paper oklch(95.6% 0.0073 95); danger: brick-red oklch(50.0% 0.1823 29.5); tag: teal-wash oklch(95.2% 0.0021 196) (+27 more in the sidecar)
Fonts: sans-serif (display, subhead, prose, ui, meta, label)
Type sizes: display clamp(1.1875rem, 1.0652rem + 0.5435vw, 1.5rem), subhead clamp(1rem, 0.9511rem + 0.2174vw, 1.125rem), prose clamp(0.9375rem, 0.913rem + 0.1087vw, 1rem) (+3 more in the frontmatter)
Spacing: page clamp(1rem, 4vw, 2rem), hair 0.125rem, xs 0.25rem, sm 0.375rem, md 0.5rem, lg 0.75rem, xl 1rem, 2xl 1.25rem, 3xl 1.5rem, 4xl 2rem, 5xl 3rem
Radius: xs 4px, sm 8px, md 12px, pill 999px
North Star: "The Field Notebook"
Rules:
- The One Accent Rule. 深緑（accent ランプ）は操作、現在地、フォーカスにだけ使う。深緑以外の色相をブランドの強調に足さない。タグの色はドメインの種類を示すためだけに使い、装飾には使わない。
- (+7 more)
Don't:
- Don't add colors outside the six ramps (`sand` / `accent` / `danger` / `horse` / `person` / `theme`); preset-panda colors are intentionally absent.
- Don't use `borderSubtle` on inputs, buttons, or selectable controls; it fails 3:1.
- Don't use `filter: brightness()` or opacity to dim disabled controls; switch to the disabled tokens (`bgDisabled`, `textSecondary`) to keep contrast measurable.
- Don't use raw spacing numbers (`p="4"` etc.) or half-pixel type steps; both scales are closed.
- Don't write a raw radius (`borderRadius: "14px"`); use `xs` 4 / `sm` 8 / `md` 12 / `pill`, and `pill` only for things that cannot be pressed. `panda/*/prefer-token` enforces this.
- Don't use shadows outside `inset` / `xs` / `sm` / `md` (`none` for flat surfaces), don't hardcode shadow values or colors in components, and don't use `bgGradient` or bevel highlights on solid buttons. Solid buttons (`primary` / `dangerSolid`) stay flat (`boxShadow: none`) with solid `bg` tokens.
- Don't hide interactive controls behind hover-only states; hover styles are wrapped in `@media (hover: hover) and (pointer: fine)`.
- Don't put disabled or pending styling on links via opacity alone; buttons keep their disabled tokens and links keep their underline / focus ring.
- Don't use color as the only signal; current location also carries `aria-current="page"` and bold weight, selected segments are bold, selected calendar cells carry the fill.
- Don't introduce a bundled font or a second font family; typography is the system `sans-serif` and icons are `lucide-react` at stroke 1.7.
- (+2 more)
Components (15): Buttons, Navigation, Search Modal（signature）, Dialogs, Segmented Control, Primary Button, Outline Button, Subtle Button, Text Field, Tag Chip, Race Badge, Memo Row Card, Dialog Panel, Sidebar Nav Item, Search Trigger
Map: packages/panda-preset/src/palette.ts
Map: docs/adr/0009-spacing-scale.md
Map: docs/adr/0010-radius-scale.md
Map: packages/panda-preset/src/sidebar.ts
Full: .impeccable/design-full.md (read a section when you need its detail)
