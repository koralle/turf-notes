const pandaRules = (prefix: "panda-web" | "panda-ui") => ({
  [`${prefix}/no-invalid-token-paths`]: "error",
  [`${prefix}/no-invalid-nesting`]: "error",
  [`${prefix}/no-dynamic-styling`]: "error",
  [`${prefix}/no-unsafe-token-fn-usage`]: "error",
  [`${prefix}/file-not-included`]: "error",
  [`${prefix}/no-deprecated`]: "error",
  [`${prefix}/no-debug`]: "error",
  [`${prefix}/extraction-diagnostics`]: "error",
  // CanvasText は CSS のシステムカラー、color-mix は currentColor の半透明化で、
  // どちらもテーマのトークンには置き換えられない。
  [`${prefix}/prefer-token`]: [
    "error",
    {
      categories: ["colors"],
      allow: [
        "[CanvasText]",
        "color-mix(in oklch, currentColor 12%, transparent)",
      ],
    },
  ],
});

export const pandaWebOxlint = {
  jsPlugin: {
    name: "panda-web",
    specifier: "@turf-notes/panda-lint/oxlint/web",
  },
  rules: pandaRules("panda-web"),
};

export const pandaUiOxlint = {
  jsPlugin: {
    name: "panda-ui",
    specifier: "@turf-notes/panda-lint/oxlint/ui",
  },
  rules: pandaRules("panda-ui"),
};
