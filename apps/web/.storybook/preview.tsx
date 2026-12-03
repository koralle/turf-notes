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
    layout: "fullscreen",
    tanstack: {
      router: {
        context: { queryClient },
      },
    },
  },
  addons: [addonDocs()],
});
