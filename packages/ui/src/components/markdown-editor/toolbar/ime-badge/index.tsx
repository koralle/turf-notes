import { Lock } from "lucide-react";

import { hiddenLabel } from "../../../../styles";
import { imeBadge } from "./styles";

export const ImeBadge = () => (
  <span className={imeBadge}>
    <Lock aria-hidden="true" size={12} />
    <span aria-hidden="true">変換中</span>
    <span className={hiddenLabel}>変換中は書式を変更できません</span>
  </span>
);
