import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { TagKindIcon, buttonClass } from "@turf-notes/ui";
import { Home, Plus, RotateCw, Settings, Tag, User } from "lucide-react";
import { useId } from "react";
import { css, cx } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { selectSidebarTags } from "../../lib/sidebar-tags";
import { meQuery, tagsQuery } from "../../rpc/queries";

/** 読み上げにだけ渡す件数ラベル用。毎レンダー呼ばずに1つ作る。 */
const srOnly = visuallyHidden();

const sidebar = css({
  bg: "bgSurface",
  borderRightColor: "borderSubtle",
  borderRightStyle: "solid",
  borderRightWidth: "1px",
  display: { base: "none", md: "flex" },
  // 横向きスマホ（高さが足りないタッチ端末）はタブバー側に切り替える。
  // `&&` は md の display に勝つため（同じ詳細度だと条件の並び順で負ける）。
  _shortTouch: { "&&": { display: "none" } },
  flex: "0 0 244px",
  flexDirection: "column",
  px: "xl",
  py: "xl",
  width: "244px",
});

const brand = css({
  alignItems: "center",
  color: "textPrimary",
  display: "flex",
  gap: "md",
  pb: "xl",
  px: "md",
});

const mark = css({
  alignItems: "center",
  bg: "accentSolid",
  borderRadius: "8px",
  boxShadow: "card",
  color: "accentOnSolid",
  display: "flex",
  fontSize: "0.75rem",
  fontWeight: 700,
  h: "26px",
  justifyContent: "center",
  w: "26px",
});

// 内側は nav の行と同じ 8px を足して、見出しマークと行の字面を左端でそろえる。
const newMemo = css({
  w: "100%",
});

// 見出しと新規ボタンは固定し、ナビとタグだけをスクロールさせる（足元のアカウント行は常に見える）。
const sidebarScroll = css({
  flex: 1,
  marginTop: "xl",
  minHeight: 0,
  overflow: "auto",
  overscrollBehavior: "contain",
});

const navList = css({
  display: "flex",
  flexDirection: "column",
  gap: "2px",
});

const navItem = css({
  alignItems: "center",
  borderRadius: "8px",
  color: "textSecondary",
  display: "flex",
  fontSize: "0.84375rem",
  gap: "md",
  minH: "36px",
  position: "relative",
  px: "md",
  py: "md",
  textDecoration: "none",
  _hover: { bg: "bgPage", color: "textPrimary" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _currentPage: { bg: "accentSubtle", color: "accentText", fontWeight: 600 },
  _pointerCoarse: { minH: "44px" },
});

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
  fontSize: "0.71875rem",
  fontWeight: 600,
  letterSpacing: "0.03em",
});

// 10件で切った一覧の続きがあることだけを、切った位置に書く。
const sideMore = css({
  color: "textTertiary",
  flexShrink: 0,
  fontSize: "0.71875rem",
  textDecoration: "none",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
  },
  _hover: { color: "textPrimary", textDecoration: "underline" },
});

const tagsError = css({
  color: "textTertiary",
  fontSize: "0.75rem",
  lineHeight: 1.5,
  mt: "xl",
  px: "md",
});

const tagsRetry = css({
  alignItems: "center",
  color: "accentText",
  display: "inline-flex",
  fontSize: "0.75rem",
  fontWeight: 600,
  gap: "xs",
  mt: "xs",
  textDecoration: "underline",
  textUnderlineOffset: "2px",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
  },
  _hover: { color: "textPrimary" },
});

const tagRow = css({
  alignItems: "center",
  borderRadius: "8px",
  color: "textPrimary",
  display: "flex",
  fontSize: "0.78125rem",
  gap: "md",
  minH: "28px",
  position: "relative",
  px: "md",
  py: "xs",
  textDecoration: "none",
  _hover: { bg: "bgPage" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _currentPage: { bg: "accentSubtle", color: "accentText", fontWeight: 600 },
  _pointerCoarse: { minH: "44px" },
});

const tagName = css({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const countStyle = css({
  color: "textTertiary",
  flexShrink: 0,
  fontSize: "0.6875rem",
  fontVariantNumeric: "tabular-nums",
  ml: "auto",
  "a[aria-current=page] &": { color: "textSecondary" },
});

const account = css({
  alignItems: "center",
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  display: "flex",
  gap: "md",
  mt: "lg",
  px: "md",
  pt: "lg",
});

const avatar = css({
  alignItems: "center",
  bg: "accentSubtle",
  borderRadius: "999px",
  color: "accentText",
  display: "flex",
  flexShrink: 0,
  h: "32px",
  justifyContent: "center",
  w: "32px",
});

const accountText = css({ minWidth: 0 });

const accountName = css({
  color: "textPrimary",
  fontSize: "0.84375rem",
  fontWeight: 600,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const accountMail = css({
  color: "textTertiary",
  fontSize: "0.78125rem",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const iconButton = css({
  alignItems: "center",
  borderRadius: "8px",
  color: "textSecondary",
  display: "flex",
  flexShrink: 0,
  h: { base: "44px", md: "32px" },
  justifyContent: "center",
  ml: "auto",
  w: { base: "44px", md: "32px" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
  },
  _hover: { bg: "bgHover", color: "textPrimary" },
});

export const Sidebar = () => {
  // `/_app` の beforeLoad が両方を温めている。ここは読むだけ。
  const tags = useQuery(tagsQuery);
  const me = useQuery(meQuery);
  const recentTagsId = useId();

  const allTags = tags.data ?? [];
  const recentTags = selectSidebarTags(allTags);

  return (
    <div className={sidebar}>
      <div className={brand}>
        <span aria-hidden="true" className={mark}>
          T
        </span>
        <span className={css({ fontSize: "0.84375rem", fontWeight: 600 })}>
          Turf Notes
        </span>
      </div>
      <Link className={cx(buttonClass(), newMemo)} to="/memos/new">
        <Plus aria-hidden="true" size={15} />
        新規メモを作成する
      </Link>
      <div className={sidebarScroll}>
        <nav aria-label="メイン">
          <ul className={navList}>
            <li>
              <Link activeOptions={{ exact: true }} className={navItem} to="/">
                <Home aria-hidden="true" size={15} />
                ホーム
              </Link>
            </li>
            <li>
              <Link
                activeOptions={{ exact: true }}
                className={navItem}
                to="/tags"
              >
                <Tag aria-hidden="true" size={15} />
                タグ
                {allTags.length > 0 ? (
                  <span className={countStyle}>
                    <span aria-hidden="true">{allTags.length}</span>
                    <span className={srOnly}>{`${allTags.length}件`}</span>
                  </span>
                ) : null}
              </Link>
            </li>
          </ul>
        </nav>
        {tags.isError ? (
          <div className={tagsError}>
            <p>タグを読み込めませんでした。</p>
            <button
              className={tagsRetry}
              onClick={() => {
                void tags.refetch();
              }}
              type="button"
            >
              <RotateCw aria-hidden="true" size={13} />
              再試行
            </button>
          </div>
        ) : null}
        {tags.isError || recentTags.length === 0 ? null : (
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
                  to="/tags"
                >
                  すべて
                </Link>
              ) : null}
            </div>
            <ol className={navList}>
              {recentTags.map((tag) => (
                <li key={tag.id}>
                  <Link
                    className={tagRow}
                    params={{ tagId: String(tag.id) }}
                    to="/tags/$tagId"
                  >
                    <TagKindIcon kind={tag.kind} />
                    <span className={tagName} title={tag.name}>
                      {tag.name}
                    </span>
                    <span className={countStyle}>
                      <span aria-hidden="true">{tag.memoCount}</span>
                      <span className={srOnly}>{`${tag.memoCount}件`}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>
      {/*
        `_app` の beforeLoad が me を待ってから描くので、me は必ずある。
        下の `me.data === undefined` は型を閉じるためだけの分岐で、画面の状態ではない。
        設定の導線はユーザー情報を要らないので分岐の外に置く。
      */}
      <div className={account}>
        {me.data === undefined ? null : (
          <>
            <span aria-hidden="true" className={avatar}>
              <User size={16} />
            </span>
            <div className={accountText}>
              <div className={accountName} title={me.data.name}>
                {me.data.name}
              </div>
              {/* 幅が足りないときは省略するので、見え切らない文字列は title で補う。 */}
              <div className={accountMail} title={me.data.email}>
                {me.data.email}
              </div>
            </div>
          </>
        )}
        <Link aria-label="設定" className={iconButton} to="/settings">
          <Settings aria-hidden="true" size={16} />
        </Link>
      </div>
    </div>
  );
};
