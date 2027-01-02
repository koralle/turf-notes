import type { OxlintOverride } from "oxlint";

type PandaPrefix = "panda-web" | "panda-ui";

const pandaRules = (
  prefix: PandaPrefix
): NonNullable<OxlintOverride["rules"]> => ({
  [`${prefix}/no-invalid-token-paths`]: "error",
  [`${prefix}/no-invalid-nesting`]: "error",
  [`${prefix}/no-dynamic-styling`]: "error",
  [`${prefix}/no-unsafe-token-fn-usage`]: "error",
  [`${prefix}/file-not-included`]: "error",
  [`${prefix}/no-deprecated`]: "error",
  [`${prefix}/no-debug`]: "error",
  [`${prefix}/extraction-diagnostics`]: "error",
  // デザイントークンを経由しない直値を全カテゴリで禁止する。
  // CanvasText は CSS のシステムカラー、color-mix は currentColor の半透明化で、
  // どちらもテーマのトークンには置き換えられない。
  [`${prefix}/prefer-token`]: [
    "error",
    {
      allow: [
        "[CanvasText]",
        "color-mix(in oklch, currentColor 12%, transparent)",
        // 角を落とすのは段の選択ではなく「面を置かない」指定。
        "0",
        // 1px の境界・光学調整は段にしない（ADR-0009）。
        "1px",
        // @pandacss/eslint-plugin@2.8.0 は定義済みの keyframes 名も hardcoded と判定する。
        "enter",
        "exit",
        "spin",
        // CSS 関数（calc / max / min / env / anchor）を含む合成値。
        "[anchor(self-end)]",
        "[anchor(self-start)]",
        "calc(100vw - 32px)",
        "min(280px, 45dvh)",
        "min(304px, 86vi)",
        "min(440px, calc(100vi - 32px))",
        "calc(var(--spacing-page) - var(--spacing-sm))",
        "calc(var(--spacing-lg) + env(safe-area-inset-left, 0px))",
        "calc(var(--spacing-lg) + env(safe-area-inset-top, 0px))",
        "calc(var(--spacing-xl) + env(safe-area-inset-bottom, 0px))",
        "calc(var(--spacing-xl) + env(safe-area-inset-left, 0px))",
        "calc(var(--spacing-xl) + env(safe-area-inset-top, 0px))",
        "max(var(--spacing-md), env(safe-area-inset-bottom, 0px))",
        "max(var(--spacing-md), env(safe-area-inset-left, 0px))",
        "max(var(--spacing-md), env(safe-area-inset-right, 0px))",
        "max(var(--spacing-md), env(safe-area-inset-top, 0px))",
        "max(var(--spacing-xl), env(safe-area-inset-bottom, 0px))",
        "max(var(--spacing-xl), env(safe-area-inset-left, 0px))",
        "max(var(--spacing-xl), env(safe-area-inset-right, 0px))",
        "max(var(--spacing-xl), env(safe-area-inset-top, 0px))",
        "max(var(--spacing-2xl), env(safe-area-inset-bottom, 0px))",
        "max(var(--spacing-2xl), env(safe-area-inset-left, 0px))",
        "max(var(--spacing-2xl), env(safe-area-inset-right, 0px))",
        "max(var(--spacing-2xl), env(safe-area-inset-top, 0px))",
        "max(var(--spacing-3xl), env(safe-area-inset-bottom, 0px))",
        "max(var(--spacing-3xl), env(safe-area-inset-left, 0px))",
        "max(var(--spacing-3xl), env(safe-area-inset-right, 0px))",
        "max(var(--spacing-3xl), env(safe-area-inset-top, 0px))",
      ],
    },
  ],
});

const createPandaConfig = (prefix: PandaPrefix, entry: "web" | "ui") => ({
  jsPlugins: [{ name: prefix, specifier: `@turf-notes/forge/panda/${entry}` }],
  rules: pandaRules(prefix),
});

export const pandaWebConfig = createPandaConfig("panda-web", "web");
export const pandaUiConfig = createPandaConfig("panda-ui", "ui");
