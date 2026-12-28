import type { PackageOverride } from "./profile.ts";

// Oxlint の files は ESLint の extglob（`@(ts|tsx)`）を解釈せず黙って無視するため brace で書く。
// eslint-plugin-storybook の flat/recommended 相当。
export const storybookOverrides = [
  {
    files: [
      "**/*.stories.{ts,tsx,js,jsx,mjs,cjs}",
      "**/*.story.{ts,tsx,js,jsx,mjs,cjs}",
    ],
    jsPlugins: [{ name: "storybook", specifier: "eslint-plugin-storybook" }],
    rules: {
      "storybook/await-interactions": "error",
      "storybook/context-in-play-function": "error",
      "storybook/default-exports": "error",
      "storybook/hierarchy-separator": "error",
      "storybook/no-redundant-story-name": "error",
      "storybook/no-renderer-packages": "error",
      "storybook/prefer-pascal-case": "error",
      "storybook/story-exports": "error",
      "storybook/use-storybook-expect": "error",
      "storybook/use-storybook-testing-library": "error",
    },
  },
] satisfies PackageOverride[];
