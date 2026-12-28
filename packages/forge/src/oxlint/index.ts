import { defineConfig } from "oxlint";
import type { OxlintConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";

import { baseConfig } from "./base.ts";
import { domainLint } from "./domain.ts";
import { landminesConfig } from "./landmines.ts";
import { expandOverrides, mergeSettings } from "./profile.ts";
import type { PackageLint } from "./profile.ts";
import { uiLint } from "./ui.ts";
import { vitestConfig } from "./vitest.ts";
import { webLint } from "./web.ts";

export const sharedConfig = defineConfig({
  extends: [core, vitestConfig, landminesConfig, antiSlop, baseConfig],
  jsPlugins: [{ name: "turf-notes", specifier: "@turf-notes/oxlint-plugin" }],
});

const buildLintConfig = (profiles: PackageLint[]): OxlintConfig => {
  const settings = mergeSettings(profiles);

  const config: OxlintConfig = {
    // Oxlint の既定は correctness を warning で有効にする。warning は `pnpm check` を落とさないので、
    // プリセットが名前で指定していない correctness ルール（新しい版で増える分を含む）も error にする。
    categories: { correctness: "deny" },
    extends: [sharedConfig],
    // Oxlint は extends した設定の ignorePatterns を継承しない。
    ignorePatterns: [
      ...(core.ignorePatterns ?? []),
      "**/.agents/skills/**",
      "**/styled-system/**",
    ],
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    options: { typeAware: true, typeCheck: true },
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    overrides: expandOverrides(profiles),
  };

  if (settings !== undefined) {
    config.settings = settings;
  }

  return config;
};

export const lintConfig = buildLintConfig([webLint, uiLint, domainLint]);
