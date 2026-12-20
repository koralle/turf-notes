import { definePreset } from "@pandacss/dev";
import presetPanda from "@pandacss/preset-panda";

// preset-panda の green / gray は Tailwind 由来の色で、このアプリのスケールと同名のまま
// 同居してしまう。extend は深くマージするので上書きでは消せないため、色カテゴリごと
// 「preset から green / gray を抜いたもの」に置き換える（`theme.tokens` は extend と違い置き換え）。
const {
  gray: _presetGray,
  green: _presetGreen,
  ...presetColors
} = presetPanda.theme.tokens.colors;

// 同じ理由で fonts も置き換える（preset の値は配列なので extend では上書きできない）。
// preset の sans は日本語フォントを含まず、同梱している Noto Sans JP が効かなくなる。
// 和文はヒラギノ→Noto Sans JP、欧文は Helvetica Neue / Arial の順で解決する。
const presetFonts = {
  ...presetPanda.theme.tokens.fonts,
  sans: {
    value: [
      '"Helvetica Neue"',
      "Arial",
      '"Hiragino Kaku Gothic ProN"',
      '"Hiragino Sans"',
      '"Noto Sans JP"',
      "sans-serif",
    ],
  },
};

/**
 * デザインの正本は `design/mockups/` のモックアップ。
 * 色は「無彩色＋深緑1色」に絞り、タグの種類だけ色で区別する。
 *
 * UI パッケージとアプリの両方がこの preset を使う。`presets` の最後に置くこと
 * （後に書いた preset が先のものを上書きする）。
 */
const uiPreset = definePreset({
  name: "turf-notes-ui",
  theme: {
    tokens: {
      colors: presetColors,
      fonts: presetFonts,
    },
    extend: {
      textStyles: {
        body: {
          description:
            "地の文。書体は fonts.body、太さは本文の 400、行間は読みやすさ優先の loose。",
          value: {
            fontFamily: "body",
            fontWeight: "normal",
            letterSpacing: "0.02em",
            lineHeight: "loose",
          },
        },
        heading: {
          description:
            "見出し。地の文と同じ書体で、太さ・字間・行間だけ見出し用に締める。",
          value: {
            fontFamily: "body",
            fontWeight: "bold",
            letterSpacing: "0.05em",
            lineHeight: "snug",
          },
        },
      },
      // トークンは3層。primitive は値そのもの（gray / green の11段、fonts.sans、
      // preset-panda の spacing / radii / fontSizes 等）、semantic は用途（下の
      // semanticTokens）、component は recipe 側（必要なときだけ足す）。単色14色は
      // gray / green スケール上の値ではないため、中間のスケールを作らず semantic 層に
      // 値のまま置く。名前と値は従来の primitive トークンから変えない。
      tokens: {
        colors: {
          // 無彩色（R=G=B）の 11 段のスケール（明るい側から 10 → 110）。
          // preset の gray は上の tokens.colors で消しているので、`gray.*` はこの 1 系統だけ。
          gray: {
            10: { value: "#e8e8e8" },
            20: { value: "#dbdbdb" },
            30: { value: "#c9c9c9" },
            40: { value: "#b0b0b0" },
            50: { value: "#929292" },
            60: { value: "#717171" },
            70: { value: "#525252" },
            80: { value: "#383838" },
            90: { value: "#252525" },
            100: { value: "#181818" },
            110: { value: "#0f0f0f" },
          },
          // 基準色 #15830d から作った 11 段のスケール（明るい側から 10 → 110）。
          // preset の green は上の tokens.colors で消しているので、`green.*` はこの 1 系統だけ。
          green: {
            10: { value: "#a1ff97" },
            20: { value: "#94f88b" },
            30: { value: "#82e578" },
            40: { value: "#68cb60" },
            50: { value: "#48ab40" },
            60: { value: "#1e8917" },
            70: { value: "#006700" },
            80: { value: "#004b00" },
            90: { value: "#003500" },
            100: { value: "#002500" },
            110: { value: "#001b00" },
          },
        },
        // モーション（Phase 3 で凍結）。UI の既定は 300ms 未満、400ms は
        // モーダル／シートの入場だけ。退場は入場より一段短くする。
        durations: {
          fastest: { value: "70ms" },
          faster: { value: "110ms" },
          fast: { value: "150ms" },
          moderate: { value: "240ms" },
          slow: { value: "400ms" },
        },
        easings: {
          standard: { value: "cubic-bezier(0.2, 0, 0, 1)" },
          enter: { value: "cubic-bezier(0, 0, 0.38, 0.9)" },
          exit: { value: "cubic-bezier(0.3, 0, 1, 1)" },
          drawer: { value: "cubic-bezier(0.32, 0.72, 0, 1)" },
          linear: { value: "linear" },
        },
      },
      keyframes: {
        enter: {
          from: { opacity: "0", transform: "scale(0.97)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        exit: {
          from: { opacity: "1", transform: "scale(1)" },
          to: { opacity: "0", transform: "scale(0.97)" },
        },
      },
      semanticTokens: {
        colors: {
          // 命名は用途で揃える。canvas=画面の地、surface=面、fg=文字、border=境界。
          canvas: { value: "#fbfbfb" },
          surface: { value: "#ffffff" },
          surfaceSubtle: { value: "#f4f4f5" },
          fg: { value: "#18181b" },
          // 補助テキストは小さく（10〜12px）出すので、WCAG AA の 4.5:1 を満たす濃さにする。
          fgMuted: { value: "#52525b" },
          fgFaint: { value: "#71717a" },
          fgOnSubtle: { value: "#3f3f46" },
          border: { value: "#e7e7ea" },
          accent: { value: "#15803d" },
          accentSubtle: { value: "#ecfdf3" },
          horse: { value: "#15803d" },
          person: { value: "#2563eb" },
          theme: { value: "#a16207" },
          danger: { value: "#b45309" },
        },
        fonts: {
          // 地の文の書体。値はプリミティブ `fonts.sans` が正本。
          body: {
            value: {
              base: "{fonts.sans}",
            },
          },
        },
      },
    },
  },
  // reduced-motion はここ1か所。utilities レイヤーに勝つため !important で止める。
  // View Transition 疑似要素と scroll-driven animation も防御的に止める（VT自体は未導入）。
  globalCss: {
    "@media (prefers-reduced-motion: reduce)": {
      "*, *::before, *::after": {
        animationDuration: "0.01ms !important",
        animationIterationCount: "1 !important",
        transitionDuration: "0.01ms !important",
        scrollBehavior: "auto !important",
      },
      "::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*)":
        {
          animation: "none !important",
        },
    },
  },
});

/**
 * アプリとパッケージが同じ preset 列を使う。片方だけに preset や condition を足すと、
 * 型は通るのに CSS が出ない（逆も起きる）ので、列ごと 1 か所に置く。
 */
export const uiPresets = [
  "@pandacss/preset-base",
  "@pandacss/preset-panda",
  uiPreset,
];

export default uiPreset;
