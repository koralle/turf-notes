import { Link } from "@tanstack/react-router";
import { fallbackBox } from "@turf-notes/ui-react";

import { actionLink } from "../../lib/action-link";

/** メモが無い（削除済み・URL の誤り）ときの表示。 */
export const MissingMemo = () => (
  <div className={fallbackBox} role="alert">
    メモが見つかりません。{" "}
    <Link className={actionLink} to="/">
      ホームへ戻る
    </Link>
  </div>
);
