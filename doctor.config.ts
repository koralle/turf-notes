import { defineConfig } from "react-doctor/api";

// React を使うのは apps/web と packages/ui。ルートから 2 つを別々に採点する。
export default defineConfig({
  projects: ["apps/web", "packages/ui"],
  // ビルド成果物は診断しない（cf の出力は `.cloudflare/output`）。
  ignore: {
    files: ["**/dist/**", "**/.cloudflare/**", "**/storybook-static/**"],
  },
  // スコア API へ診断（ファイルパスと指摘文）を送らない。CI でも同じ設定で走らせる。
  noScore: true,
  // いまは指摘を直さず advisory で回す。落ち着いたら warning / error に締める。
  blocking: "none",
});
