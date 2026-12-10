import addonDocs from "@storybook/addon-docs";
import { definePreview } from "storybook-solidjs-vite";

/**
 * パッケージ単体の story 用。`preview.meta()` の型と、単体で開いたときの既定だけを決める。
 */
export default definePreview({
  addons: [addonDocs()],
});
