import { fmtConfig } from "./oxfmt/config.ts";
import { lintConfig } from "./oxlint/index.ts";

export const workspaceConfig = { fmt: fmtConfig, lint: lintConfig };
