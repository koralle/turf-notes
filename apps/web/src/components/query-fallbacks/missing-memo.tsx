import { Link } from "@tanstack/react-router";
import { fallbackBox } from "@turf-notes/ui";
import { Home } from "lucide-react";

import { actionLink } from "../../lib/action-link";

/** メモが無い（削除済み・URL の誤り）ときの表示。 */
export const MissingMemo = () => (
  <div className={fallbackBox} role="alert">
    メモが見つかりません。{" "}
    <Link className={actionLink} to="/">
      <Home aria-hidden="true" size={13} />
      ホームへ戻る
    </Link>
  </div>
);
