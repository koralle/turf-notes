import type { OxlintOverride } from "oxlint";
import react from "ultracite/oxlint/react";

export const reactConfig = {
  plugins: react.plugins,
  rules: react.rules,
} satisfies Pick<OxlintOverride, "plugins" | "rules">;
