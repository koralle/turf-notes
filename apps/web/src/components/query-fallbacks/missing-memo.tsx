import { Link } from "@tanstack/react-router";

import { actionLink } from "../../lib/action-link";
import { fallbackBox } from "./styles";

/** メモが無い（削除済み・URL の誤り）ときの表示。 */
export const MissingMemo = () => (
  <div className={fallbackBox} role="alert">
    メモが見つかりません。{" "}
    <Link className={actionLink} to="/">
      ホームへ戻る
    </Link>
  </div>
);
