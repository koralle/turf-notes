import { defineConfig } from "@pandacss/dev";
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
 */
export default defineConfig({
  // v2 は preset を自動で追加しない。v1 の既定（base + panda）を明示する。
  presets: ["@pandacss/preset-base", "@pandacss/preset-panda"],
  // リセットは `src/index.css` で読み込む kiso.css。ここを true に戻すと
  // reset レイヤーで二重になり、kiso.css とどちらが勝つか分からなくなる。
  preflight: false,
  include: ["./src/**/*.{ts,tsx}"],
  exclude: [],
  outdir: "styled-system",
  jsxFramework: "react",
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
        button: {
          description:
            "ボタンのラベル。太さは bold で、行送りは 1.5。アイコンは 1lh なので、この行送りがアイコンの大きさも決める。字間は本文と同じ 0.02em（12px の太字は詰めると読みにくい）。",
          value: {
            fontFamily: "body",
            fontWeight: "bold",
            letterSpacing: "0.02em",
            lineHeight: "normal",
          },
        },
      },
      // 回転。待機中のアイコン（LoaderCircle）だけで使う。
      keyframes: {
        spin: { to: { transform: "rotate(1turn)" } },
      },
      tokens: {
        colors: {
          bg: { value: "#fbfbfb" },
          panel: { value: "#ffffff" },
          ink: { value: "#18181b" },
          // 補助テキストは小さく（10〜12px）出すので、WCAG AA の 4.5:1 を満たす濃さにする。
          muted: { value: "#52525b" },
          faint: { value: "#71717a" },
          line: { value: "#e7e7ea" },
          accent: { value: "#15803d" },
          accentWeak: { value: "#ecfdf3" },
          chip: { value: "#f4f4f5" },
          chipInk: { value: "#3f3f46" },
          horse: { value: "#15803d" },
          person: { value: "#2563eb" },
          theme: { value: "#a16207" },
          danger: { value: "#b45309" },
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
      },
      semanticTokens: {
        colors: {
          text: {
            DEFAULT: {
              value: {
                base: "{colors.gray.30}",
              },
            },
          },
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
});
