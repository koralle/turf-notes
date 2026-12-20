import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/tanstack-react";

import "../src/index.css";
import "../src/routeTree.gen";
import { QueryClientProvider } from "@tanstack/react-query";

import { resetHandlers, startWorker } from "../src/mocks/browser";
import { createAppQueryClient } from "../src/rpc/query-client";

const queryClient = createAppQueryClient();

export default definePreview({
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  loaders: [
    async () => {
      await startWorker();
      resetHandlers();
      queryClient.clear();

      return {};
    },
  ],
  parameters: {
    // a11y はゲートとして効かせる（既定の todo では違反しても落ちない）。
    // RAC の pending ボタン告知用 live-region（role="log" の内部要素）は
    // 自分自身を aria-labelledby で参照するため axe が role-img-alt の
    // 違反と判定する（ブラウザの accname では名前が解決できることを確認済み）。
    // アプリの DOM ではないため、告知用の子要素だけを監査コンテキストから除く。
    a11y: {
      context: {
        exclude: ["div[role='log'][aria-live='assertive'] > div[role='img']"],
      },
      test: "error",
    },
    layout: "fullscreen",
    tanstack: {
      router: {
        context: { queryClient },
      },
    },
  },
  addons: [addonA11y(), addonDocs()],
});
