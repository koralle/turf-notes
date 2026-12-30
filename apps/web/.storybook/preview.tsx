import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/tanstack-react";
import { QueryClientProvider } from "@tanstack/react-query";

import "../src/index.css";
import "../src/routeTree.gen";
import { a11yParameters } from "@turf-notes/forge/storybook";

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
    ...a11yParameters,
    layout: "fullscreen",
    tanstack: {
      router: {
        context: { queryClient },
      },
    },
  },
  addons: [addonA11y(), addonDocs()],
});
