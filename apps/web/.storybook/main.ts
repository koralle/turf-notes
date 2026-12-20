import path from "node:path";

import { defineMain } from "@storybook/tanstack-react/node";
import viteReact from "@vitejs/plugin-react";
import { msw } from "msw/vite";
import { mergeConfig } from "vite";

const dirname = import.meta.dirname;

export default defineMain({
  addons: [
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-vitest",
  ],
  core: {
    builder: {
      name: "@storybook/builder-vite",
      options: {
        // アプリ本体の vite.config.ts（Cloudflare / TanStack Start）を読み込ませない。
        viteConfigPath: path.resolve(dirname, "vite.config.ts"),
      },
    },
  },
  // 開発時のみ出るオンボーディング（サイドバーのチェックリストと設定メニューの Guide）を消す。
  features: {
    menuOnboardingChecklist: false,
    sidebarOnboardingChecklist: false,
  },
  framework: { name: "@storybook/tanstack-react", options: {} },
  // UI パッケージの story もこの Storybook で見る（設定はここ 1 つに保つ）。
  stories: [
    "../src/**/*.stories.@(ts|tsx)",
    "../../../packages/ui/src/**/*.stories.@(ts|tsx)",
  ],
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      plugins: [viteReact(), msw()],
    }),
});
