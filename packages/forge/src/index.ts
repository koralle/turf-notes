import { fmtConfig } from "./oxfmt/index.ts";
import { lintConfig } from "./oxlint/index.ts";

export const workspaceConfig = { fmt: fmtConfig, lint: lintConfig };
