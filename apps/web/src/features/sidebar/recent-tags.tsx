import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Button, TagKindIcon } from "@turf-notes/ui";
import { RotateCw } from "lucide-react";
import { startTransition, useId, useTransition } from "react";
import type { TransitionFunction } from "react";
import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { selectSidebarTags } from "../../lib/sidebar-tags";
import { tagsQuery } from "../../rpc/queries";
import { CountBadge } from "./count-badge";
import { navList } from "./nav-list";

const sideHead = css({
  alignItems: "baseline",
  display: "flex",
  gap: "sm",
  justifyContent: "space-between",
  mt: "xl",
  mb: "md",
  px: "md",
  _pointerCoarse: { mb: "sm", mt: "lg" },
});

const sideLabel = css({
  color: "textTertiary",
  fontSize: "meta",
  fontWeight: "bold",
  // 字間は見出し（textStyles.heading）と同じ値に寄せる。
  letterSpacing: "0.05em",
});

// 10件で切った一覧の続きがあることだけを、切った位置に書く。
const sideMore = css({
  alignItems: "center",
  color: "textTertiary",
  display: "inline-flex",
  flexShrink: 0,
  fontSize: "meta",
  // 文字だけだと当たり判定が行の高さに負けるので、24px を下限にする（2.5.8）。
  minH: "24px",
  textDecoration: "none",
  transitionDuration: "fast",
  transitionProperty: "color",
  transitionTimingFunction: "standard",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
  },
  _hover: { color: "textPrimary", textDecoration: "underline" },
  _pointerCoarse: { minH: "44px" },
});

const tagsError = css({
  color: "textTertiary",
  fontSize: "meta",
  lineHeight: 1.5,
  mt: "xl",
  px: "md",
});

// 文言の下に置くので、行の高さは詰めたまま左端にそろえる。
const retryButton = css({ alignSelf: "flex-start", mt: "xs" });

// 一覧の代わりに置く一行。行が無いことを黙って隠さない。
const sideEmpty = css({
  color: "textTertiary",
  fontSize: "meta",
  lineHeight: 1.5,
  px: "md",
  py: "xs",
});

// 初回取得の間は、行が後から入っても高さが跳ねないよう箱だけ先に置く。
const loadingList = css({
  display: "flex",
  flexDirection: "column",
  gap: "hair",
  px: "md",
});

const loadingRow = css({
  bg: "bgSunken",
  borderRadius: "8px",
  minH: "44px",
});

const srLoading = visuallyHidden();

const tagRow = css({
  alignItems: "center",
  borderRadius: "8px",
  color: "textPrimary",
  display: "flex",
  fontSize: "meta",
  gap: "md",
  minH: "28px",
  position: "relative",
  px: "md",
  py: "xs",
  textDecoration: "none",
  transitionDuration: "fast",
  transitionProperty: "background-color, color, transform",
  transitionTimingFunction: "standard",
  _active: { transform: "scale(0.97)" },
  // 面は navList の ::before が持つ。文字色だけは hover で落とさない。
  _hover: {
    bg: "bgHover",
    "&[aria-current=page]": { color: "accentText" },
  },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _currentPage: { color: "accentText", fontWeight: "bold" },
  _pointerCoarse: { minH: "44px" },
});

const tagName = css({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

/**
 * 最近使ったタグ。取得に失敗したときは一覧の代わりに再試行を出す
 * （空の一覧と見分けが付くように）。
 */
export const RecentTags = ({
  onNavigate,
}: {
  onNavigate?: TransitionFunction | undefined;
} = {}) => {
  // `/_authenticated` の beforeLoad が温めている。ここは読むだけ。
  const tags = useQuery(tagsQuery);
  const recentTagsId = useId();

  const handleNavigate =
    onNavigate === undefined
      ? undefined
      : () => {
          startTransition(onNavigate);
        };

  // 再取得を transition にすると、待っている間も一覧の描画を止めない。
  // React 19 は async の完了まで isPending を立てるので、ボタンの読み込み中も自前の state 無しで出せる。
  const [isPending, startRetry] = useTransition();

  // 再取得の間も出したままにする。`isError` は refetch の開始で false に戻るので、
  // それだけだと「再試行を押すとエラーが消えて空欄になる」ちらつきが出る。
  if (tags.isError || isPending) {
    return (
      <div className={tagsError}>
        <p>
          タグを読み込めませんでした。通信状況を確認して、またお試しください。
        </p>
        <Button
          className={retryButton}
          isPending={isPending}
          onPress={() => {
            startRetry(async () => {
              await tags.refetch();
            });
          }}
          size="sm"
          variant="subtle"
        >
          {/* 読み込み中は Button がスピナーを出すので、回転アイコンは重ねない。 */}
          {isPending ? null : (
            <RotateCw aria-hidden="true" nonScalingStroke size={13} />
          )}
          再試行
        </Button>
      </div>
    );
  }

  // 取得前は空と区別が付かないので、見出しと読み込み中の箱を出す。
  if (tags.data === undefined) {
    return (
      <nav aria-busy="true" aria-labelledby={recentTagsId}>
        <div className={sideHead}>
          <span className={sideLabel} id={recentTagsId}>
            最近のタグ
          </span>
        </div>
        <output className={loadingList}>
          <span className={srLoading}>タグを読み込み中…</span>
          <span aria-hidden="true" className={loadingRow} />
          <span aria-hidden="true" className={loadingRow} />
          <span aria-hidden="true" className={loadingRow} />
        </output>
      </nav>
    );
  }

  const allTags = tags.data;
  const recentTags = selectSidebarTags(allTags);

  return (
    <nav aria-labelledby={recentTagsId}>
      <div className={sideHead}>
        <span className={sideLabel} id={recentTagsId}>
          最近のタグ
        </span>
        {allTags.length > recentTags.length ? (
          <Link
            // タグの詳細を開いている間まで「現在地」にしない。
            activeOptions={{ exact: true }}
            aria-label="すべてのタグ"
            className={sideMore}
            onClick={handleNavigate}
            to="/tags"
          >
            すべて
          </Link>
        ) : null}
      </div>
      {recentTags.length === 0 ? (
        <p className={sideEmpty}>まだありません</p>
      ) : (
        <ol className={navList({ currentAnchor: "tags" })}>
          {recentTags.map((tag) => (
            <li key={tag.id}>
              <Link
                className={tagRow}
                onClick={handleNavigate}
                params={{ tagId: String(tag.id) }}
                to="/tags/$tagId"
              >
                <TagKindIcon kind={tag.kind} />
                <span className={tagName} title={tag.name}>
                  {tag.name}
                </span>
                <CountBadge
                  count={tag.memoCount}
                  srLabel={`メモ${tag.memoCount}件`}
                />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </nav>
  );
};
