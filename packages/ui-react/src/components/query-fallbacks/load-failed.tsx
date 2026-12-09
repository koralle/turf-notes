import { fallbackAction, fallbackBox } from "./styles";

/** 読み込みに失敗したときの表示。onRetry は失敗した取得をやり直す。 */
export const LoadFailed = ({ onRetry }: { onRetry: () => void }) => (
  <div className={fallbackBox} role="alert">
    読み込みに失敗しました。{" "}
    <button className={fallbackAction} onClick={onRetry} type="button">
      もう一度読み込む
    </button>
  </div>
);
