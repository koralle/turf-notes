import { workspaceConfig } from "@turf-notes/forge";
import { defineConfig } from "vite-plus";

export default defineConfig({
  fmt: workspaceConfig.fmt,
  lint: workspaceConfig.lint,
});
