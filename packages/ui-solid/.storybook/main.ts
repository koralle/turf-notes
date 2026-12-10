import { defineMain } from "storybook-solidjs-vite";

export default defineMain({
  addons: ["@storybook/addon-docs"],
  // 開発時のみ出るオンボーディング（サイドバーのチェックリストと設定メニューの Guide）を消す。
  features: {
    menuOnboardingChecklist: false,
    sidebarOnboardingChecklist: false,
  },
  framework: "storybook-solidjs-vite",
  // このパッケージの部品だけを出す。アプリの Storybook は ui-react 側を見ている。
  stories: ["../src/**/*.stories.@(ts|tsx)"],
});
