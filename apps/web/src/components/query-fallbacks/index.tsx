import { Link, useRouter } from "@tanstack/react-router";
import type { TransitionFunction } from "react";
import { css } from "styled-system/css";

import { actionLink } from "../../lib/action-link";
import { useAction } from "../button/use-action";

const box = css({
  color: "muted",
  display: "block",
  fontSize: "13px",
  p: "40px",
  textAlign: "center",
});

// 地の文の中に置くので文字サイズは引き継ぐ（Button の text variant は行間が変わる）。
// router.tsx からも読むので、react-aria-components をルートのチャンクに巻き込まない。
const actionButton = css({
  bg: "transparent",
  border: "none",
  color: "accent",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "inherit",
  p: 0,
  textDecoration: "underline",
  _disabled: { cursor: "default", opacity: 0.6 },
});

/** 読み込み中の表示。loader が温めていれば出ない（ADR-0006）。 */
export const Loading = () => <output className={box}>読み込み中…</output>;

/** 読み込みに失敗したときの表示。action は失敗した取得をやり直す。 */
export const LoadFailed = ({ action }: { action: TransitionFunction }) => {
  const { isPending, run } = useAction(action);

  return (
    <div className={box} role="alert">
      読み込みに失敗しました。{" "}
      <button
        className={actionButton}
        data-pending={isPending || undefined}
        disabled={isPending}
        onClick={run}
        type="button"
      >
        もう一度読み込む
      </button>
    </div>
  );
};

/**
 * loader が失敗したときの画面（route の `errorComponent`）。
 * 再試行は loader をやり直す。この時点では画面が組まれていないので、取得だけをやり直せる。
 */
export const ReadError = () => {
  const router = useRouter();

  return (
    <LoadFailed
      action={() => {
        void router.invalidate();
      }}
    />
  );
};

/** メモが無い（削除済み・URL の誤り）ときの表示。 */
export const MissingMemo = () => (
  <div className={box} role="alert">
    メモが見つかりません。{" "}
    <Link className={actionLink} to="/">
      ホームへ戻る
    </Link>
  </div>
);
