import { fileURLToPath } from "node:url";

import { createPandaOxlintPlugin } from "./plugin.ts";

const packageDir = fileURLToPath(
  new URL("../../../../apps/web/", import.meta.url)
);

export default await createPandaOxlintPlugin(packageDir);
