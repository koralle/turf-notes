import { RotateCw } from "lucide-react";
import { Button } from "react-aria-components";

import { fallbackAction, fallbackBox } from "../styles";

/** 読み込みに失敗したときの表示。onRetry は失敗した取得をやり直す。 */
export const LoadFailed = ({ onRetry }: { onRetry: () => void }) => (
  <div className={fallbackBox} role="alert">
    読み込みに失敗しました。{" "}
    <Button className={fallbackAction} onPress={onRetry}>
      <RotateCw aria-hidden="true" size={13} />
      もう一度読み込む
    </Button>
  </div>
);
