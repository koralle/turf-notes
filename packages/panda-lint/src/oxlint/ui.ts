import { fileURLToPath } from "node:url";

import { createPandaOxlintPlugin } from "./plugin.ts";

const packageDir = fileURLToPath(
  new URL("../../../../packages/ui/", import.meta.url)
);

export default await createPandaOxlintPlugin(packageDir);
