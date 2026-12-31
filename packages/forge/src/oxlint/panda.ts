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
  // コンポーネントではプリミティブな色の段（sand.0 など）を直接使わず、
  // セマンティックカラートークン（bgSurface など）を使う。
  [`${prefix}/no-primitive-token`]: [
    "error",
    {
      categories: ["colors"],
      // ランプの段ではなく直接値を持つ意味トークン（bgOverlay）は Panda が
      // primitive 扱いするため誤検知になる。transparent も同様。
      allow: [
        "transparent",
        "colors.transparent",
        "bgOverlay",
        "colors.bgOverlay",
      ],
    },
  ],
  // CanvasText / Canvas / Highlight は CSS のシステムカラー（forced-colors 用）、
  // color-mix は currentColor の半透明化で、どちらもテーマのトークンには置き換えられない。
  // 角丸は radii の段（xs / sm / md / pill）だけを使う。直値はここで落とす。
  // 影とグラデーションもトークンの段だけを使う。
  [`${prefix}/prefer-token`]: [
    "error",
    {
      categories: ["colors", "radii", "shadows", "gradients"],
      allow: [
        "[CanvasText]",
        "[Canvas]",
        "[Highlight]",
        "color-mix(in oklch, currentColor 12%, transparent)",
        // 角を落とすのは段の選択ではなく「面を置かない」指定。
        "0",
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
