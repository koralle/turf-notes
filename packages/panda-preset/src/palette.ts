/**
 * 色の primitive（段）と semantic（用途）。`panda-preset.ts` はこれを preset に差し込むだけ。
 *
 * 段の作り方（`palette.test.ts` が規則として検査している）:
 *  - 1つの色相に1本のランプ。ライトとダークは同じランプの別の段を指す
 *  - L は OKLCH の知覚明度。端を細かく中段を粗くした対称な梯子（隣接 0.03 以上）
 *  - 色相は全段で固定。端は 1.0 / 0.0 に届かせない
 *  - 彩度はその色相が sRGB で出せる最大に対する割合。明るい側の淡い面は 0.2 前後、
 *    中ほどで最大、暗い側はダークの淡い面として使うので 0.6 前後まで戻す
 *  - 無彩色の彩度は 0.009 で頭打ち（名付けられない程度の暖色）
 *  - ブランド色 #166534 は accent の段70 にピン留めし、そこから外側へ伸ばす
 *    （その1段だけ間隔が不揃いになる）
 *  - 使われない段は置かない。全段が semanticColors のどれかに使われている
 *  - 色は全て OKLCH で書く。rgb() / hex を新しく持ち込まない（混色を色空間の違う値と
 *    混ぜると、同じ絵を作るのに2つの表記を読むことになる）。透明度が要るときは
 *    `oklch(L C H / a)`、混色は `color-mix(in oklch, var(--colors-…) N%, transparent)`。
 *    ただし**文字が載る色は段から取る**（混色で作ると、コントラストを事前に測れない）
 *  詳細は ADR-0008。
 */

export interface ColorStep {
  value: string;
}

export type ColorRamp = Record<string, ColorStep>;

export type ColorRamps = Record<
  "sand" | "accent" | "danger" | "horse" | "person" | "theme",
  ColorRamp
>;

export interface SemanticColor {
  value: { base: string; _dark: string };
}

export const colorRamps = {
  sand: {
    0: { value: "oklch(99.5% 0.0002 95)" },
    10: { value: "oklch(95.6% 0.0073 95)" },
    20: { value: "oklch(91.0% 0.0090 95)" },
    30: { value: "oklch(85.1% 0.0090 95)" },
    40: { value: "oklch(77.8% 0.0090 95)" },
    // ダークの textTertiary（この段）が bgHover（sand.90）の上で 4.5:1 を割るため、
    // 69.3% から上げてある。この段だけ 40→50 の間隔が詰まる。
    50: { value: "oklch(72.0% 0.0090 95)" },
    60: { value: "oklch(60.0% 0.0090 95)" },
    70: { value: "oklch(50.7% 0.0090 95)" },
    80: { value: "oklch(42.2% 0.0090 95)" },
    90: { value: "oklch(34.9% 0.0090 95)" },
    100: { value: "oklch(29.0% 0.0090 95)" },
    110: { value: "oklch(24.4% 0.0090 95)" },
    120: { value: "oklch(20.5% 0.0090 95)" },
  },
  accent: {
    0: { value: "oklch(99.5% 0.0002 151.33)" },
    10: { value: "oklch(93% 0.025 151.33)" },
    20: { value: "oklch(87.5% 0.0461 151.33)" },
    30: { value: "oklch(77.7% 0.0818 151.33)" },
    40: { value: "oklch(66.6% 0.1031 151.33)" },
    50: { value: "oklch(56.8% 0.1142 151.33)" },
    60: { value: "oklch(49.7% 0.1160 151.33)" },
    70: { value: "oklch(44.8% 0.1083 151.33)" },
    80: { value: "oklch(37.6% 0.0849 151.33)" },
    90: { value: "oklch(29% 0.045 151.33)" },
  },
  danger: {
    0: { value: "oklch(99.5% 0.0001 29.5)" },
    10: { value: "oklch(93.5% 0.018 29.5)" },
    30: { value: "oklch(79.8% 0.0460 29.5)" },
    50: { value: "oklch(60.9% 0.1867 29.5)" },
    60: { value: "oklch(54.4% 0.1937 29.5)" },
    70: { value: "oklch(50.0% 0.1823 29.5)" },
    80: { value: "oklch(40.9% 0.1411 29.5)" },
    90: { value: "oklch(29.5% 0.035 29.5)" },
  },
  horse: {
    0: { value: "oklch(94.5% 0.02 196)" },
    10: { value: "oklch(83.1% 0.0419 196)" },
    20: { value: "oklch(61.8% 0.0793 196)" },
    30: { value: "oklch(40.6% 0.0619 196)" },
    40: { value: "oklch(28.5% 0.0147 196)" },
  },
  person: {
    0: { value: "oklch(94.5% 0.018 264)" },
    10: { value: "oklch(83.1% 0.0248 264)" },
    20: { value: "oklch(61.8% 0.11 264)" },
    30: { value: "oklch(40.6% 0.12 264)" },
    40: { value: "oklch(28.5% 0.0589 264)" },
  },
  theme: {
    0: { value: "oklch(94.5% 0.025 72)" },
    10: { value: "oklch(83.1% 0.0412 72)" },
    20: { value: "oklch(61.8% 0.0998 72)" },
    30: { value: "oklch(40.6% 0.0779 72)" },
    40: { value: "oklch(28.5% 0.0186 72)" },
  },
  // 色として使う唯一のキーワード。preset の色を持たない構成にしたので自前で足す。
  transparent: { value: "transparent" },
} satisfies ColorRamps & { transparent: ColorStep };

/**
 * 色の用途。コンポーネントが参照してよいのはこの層だけ。
 * `base` がライト、`_dark` がダーク（`.dark &`）。切り替えはクラス1つで、
 * `prefers-color-scheme` とは併用しない。
 */
export const semanticColors = {
  bgPage: {
    value: { base: "{colors.sand.10}", _dark: "{colors.sand.120}" },
  },
  bgSurface: {
    value: { base: "{colors.sand.0}", _dark: "{colors.sand.110}" },
  },
  bgSunken: {
    value: { base: "{colors.sand.20}", _dark: "{colors.sand.100}" },
  },
  bgHover: {
    value: { base: "{colors.sand.30}", _dark: "{colors.sand.90}" },
  },
  bgDisabled: {
    value: { base: "{colors.sand.20}", _dark: "{colors.sand.100}" },
  },
  // モーダルの後ろに敷く幕。段ではなく不透明度を持つ唯一の色なので、oklch の alpha を直接書く。
  // ダークは地がすでに暗く、同じ不透明度では幕が掛かっているように見えないため濃くする。
  bgOverlay: {
    value: { base: "oklch(0 0 0 / 0.2)", _dark: "oklch(0 0 0 / 0.45)" },
  },
  borderSubtle: {
    value: { base: "{colors.sand.30}", _dark: "{colors.sand.90}" },
  },
  borderDefault: {
    value: { base: "{colors.sand.60}", _dark: "{colors.sand.50}" },
  },
  borderStrong: {
    value: { base: "{colors.sand.70}", _dark: "{colors.sand.40}" },
  },
  textPrimary: {
    value: { base: "{colors.sand.120}", _dark: "{colors.sand.20}" },
  },
  textSecondary: {
    value: { base: "{colors.sand.90}", _dark: "{colors.sand.30}" },
  },
  textTertiary: {
    value: { base: "{colors.sand.80}", _dark: "{colors.sand.50}" },
  },
  accentSubtle: {
    value: { base: "{colors.accent.10}", _dark: "{colors.accent.90}" },
  },
  accentSubtleHover: {
    value: { base: "{colors.accent.20}", _dark: "{colors.accent.80}" },
  },
  accentBorder: {
    value: { base: "{colors.accent.60}", _dark: "{colors.accent.50}" },
  },
  accentSolid: {
    value: { base: "{colors.accent.70}", _dark: "{colors.accent.60}" },
  },
  // グラデーションの下端。塗りボタン専用で、単色の accentSolid と対で使う。
  accentSolidTo: {
    value: { base: "{colors.accent.80}", _dark: "{colors.accent.70}" },
  },
  accentSolidHover: {
    value: { base: "{colors.accent.80}", _dark: "{colors.accent.70}" },
  },
  accentSolidStroke: {
    value: { base: "{colors.accent.80}", _dark: "{colors.accent.50}" },
  },
  accentText: {
    value: { base: "{colors.accent.70}", _dark: "{colors.accent.30}" },
  },
  accentOnSolid: {
    value: { base: "{colors.accent.0}", _dark: "{colors.accent.0}" },
  },
  focusRing: {
    value: { base: "{colors.accent.70}", _dark: "{colors.accent.40}" },
  },
  // 塗りの内側に描くリング専用。focusRing を accentSolid の上に重ねると同じ段なので
  // 1.00:1 になり、選択済みのセルにフォーカスがあることが見えなくなる。
  focusRingOnSolid: {
    value: { base: "{colors.accent.0}", _dark: "{colors.accent.0}" },
  },
  dangerSubtle: {
    value: { base: "{colors.danger.10}", _dark: "{colors.danger.90}" },
  },
  dangerBorder: {
    value: { base: "{colors.danger.60}", _dark: "{colors.danger.50}" },
  },
  dangerSolid: {
    value: { base: "{colors.danger.70}", _dark: "{colors.danger.60}" },
  },
  dangerSolidTo: {
    value: { base: "{colors.danger.80}", _dark: "{colors.danger.70}" },
  },
  dangerSolidHover: {
    value: { base: "{colors.danger.80}", _dark: "{colors.danger.80}" },
  },
  dangerSolidStroke: {
    value: { base: "{colors.danger.80}", _dark: "{colors.danger.50}" },
  },
  dangerText: {
    value: { base: "{colors.danger.80}", _dark: "{colors.danger.30}" },
  },
  dangerOnSolid: {
    value: { base: "{colors.danger.0}", _dark: "{colors.danger.0}" },
  },
  horseSubtle: {
    value: { base: "{colors.horse.0}", _dark: "{colors.horse.40}" },
  },
  horseText: {
    value: { base: "{colors.horse.30}", _dark: "{colors.horse.10}" },
  },
  horseDot: {
    value: { base: "{colors.horse.20}", _dark: "{colors.horse.20}" },
  },
  personSubtle: {
    value: { base: "{colors.person.0}", _dark: "{colors.person.40}" },
  },
  personText: {
    value: { base: "{colors.person.30}", _dark: "{colors.person.10}" },
  },
  personDot: {
    value: { base: "{colors.person.20}", _dark: "{colors.person.20}" },
  },
  themeSubtle: {
    value: { base: "{colors.theme.0}", _dark: "{colors.theme.40}" },
  },
  themeText: {
    value: { base: "{colors.theme.30}", _dark: "{colors.theme.10}" },
  },
  themeDot: {
    value: { base: "{colors.theme.20}", _dark: "{colors.theme.20}" },
  },
} satisfies Record<string, SemanticColor>;
