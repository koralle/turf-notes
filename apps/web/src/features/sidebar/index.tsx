import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { TagKindIcon, buttonClass } from "@turf-notes/ui";
import { Home, Plus, RotateCw, Settings, Tag, User } from "lucide-react";
import { useId } from "react";
import { css, cva, cx } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { selectSidebarTags } from "../../lib/sidebar-tags";
import { meQuery, tagsQuery } from "../../rpc/queries";

/** 読み上げにだけ渡す件数ラベル用。毎レンダー呼ばずに1つ作る。 */
const srOnly = visuallyHidden();

const sidebar = css({
  bg: "bgSurface",
  borderInlineEndColor: "borderSubtle",
  borderInlineEndStyle: "solid",
  borderInlineEndWidth: "1px",
  display: { base: "none", md: "flex" },
  // 横向きスマホ（高さが足りないタッチ端末）はタブバー側に切り替える。
  // `&&` は md の display に勝つため（同じ詳細度だと条件の並び順で負ける）。
  _shortTouch: { "&&": { display: "none" } },
  flex: "0 0 244px",
  flexDirection: "column",
  // 幅は 244px で固定する。flex アイテムの `min-width: auto` のままだと、
  // 省略されるはずの長いタグ名（nowrap）が最小幅として効き、列が広がってしまう。
  minWidth: 0,
  px: "xl",
  py: "xl",
});

// ブランド。ロゴをホームへのリンクにするのが一般的だが、ルータは現在地のリンクに
// 必ず aria-current を付けるので、"/" を指す導線が2つになり「現在のページ」を
// 2 回読み上げる。ホームは下のナビが持つので、ここは装飾に留める。
const brand = css({
  alignItems: "center",
  color: "textPrimary",
  display: "flex",
  gap: "md",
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

// 中身は `buttonClass` の `justify-content: safe center` で中央に置かれる（行のように左端へは
// そろえない）。ラベルはホーム上部のボタンと同じ「新規メモ」で、列の幅に収まる。
// 押下の縮みは RAC の `Button` にしか付かないので、リンクである CTA は `:active` で持つ。
const newMemo = css({
  mt: "xl",
  _active: { transform: "scale(0.97)" },
  w: "100%",
});

// 見出しと新規ボタンは固定し、ナビとタグだけをスクロールさせる（足元のユーザー行は常に見える）。
const sidebarScroll = css({
  flex: 1,
  marginTop: "xl",
  minHeight: 0,
  overflow: "auto",
  overscrollBehavior: "contain",
  // 細いスクロールバー。バーの出現で行の幅が詰まらないよう、溝は常に確保する。
  scrollbarGutter: "stable",
  scrollbarWidth: "thin",
});

/**
 * 現在地の面は行ではなく一覧の `::before` 1枚で描く。現在地の行をアンカーにして
 * （anchor positioning）、行が変わると面だけが次の行へ移動する。面を行の後ろに
 * 置けるので、色・太さの切り替えは行側のまま。
 * アンカーを引けないブラウザでは面を出さず、行そのものを塗る（アンカーは文書全体で
 * 解決されるので、名前は一覧ごとに変える。同じ名前にすると、現在地を持たない側の
 * 一覧がもう一方の一覧の行に引き寄せられる）。
 */
const navList = cva({
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    position: "relative",
    "&::before": {
      bg: "accentSubtle",
      borderRadius: "8px",
      content: '""',
      insetBlockEnd: "[anchor(self-end)]",
      insetBlockStart: "[anchor(self-start)]",
      insetInlineEnd: "[anchor(self-end)]",
      insetInlineStart: "[anchor(self-start)]",
      pointerEvents: "none",
      position: "absolute",
      transitionProperty: "inset",
      transitionTimingFunction: "standard",
    },
    "@supports (position-anchor: --x)": {
      // 面は ::before が持つ。行のホバー面がその上に乗ると、現在地の色が消える。
      "& > li > a[aria-current=page]:hover": { bg: "transparent" },
    },
    "@supports not (position-anchor: --x)": {
      "&::before": { content: "none" },
      "& > li > a[aria-current=page]": { bg: "accentSubtle" },
    },
    // 強制色は background-color を落とすので、面は縁だけで残す。
    // （面が出るのはアンカーを引けるブラウザだけ。引けない場合は太字だけが残る）
    "@media (forced-colors: active)": {
      "&::before": {
        borderColor: "[CanvasText]",
        borderStyle: "solid",
        borderWidth: "1px",
      },
    },
  },
  variants: {
    currentAnchor: {
      main: {
        "& > li > a[aria-current=page]": { anchorName: "--main-current" },
        // 段差（36px + 2px）で 2 つしかないので、落ち着いて見せる。
        "&::before": {
          positionAnchor: "--main-current",
          transitionDuration: "moderate",
        },
      },
      tags: {
        "& > li > a[aria-current=page]": { anchorName: "--tag-current" },
        // 行が 28px と近く、行き来も頻繁なので短め。150ms だと面が飛んだように
        // 見え、240ms だと重い。
        "&::before": {
          positionAnchor: "--tag-current",
          transitionDuration: "brisk",
        },
      },
    },
  },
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
  transitionDuration: "fast",
  transitionProperty: "background-color, color, transform",
  transitionTimingFunction: "standard",
  // 押下の手応え。ボタンと同じ 0.97（`buttonClass` の `[data-pressed]` と同値）。
  _active: { transform: "scale(0.97)" },
  "& svg": { flexShrink: 0 },
  // hover の規則は currentPage より後ろに出力されるので、現在地の色はここで戻す。
  _hover: {
    bg: "bgHover",
    color: "textPrimary",
    "&[aria-current=page]": { color: "accentText" },
  },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  // 現在地の面は navList の ::before が持つ。
  _currentPage: { color: "accentText", fontWeight: 600 },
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
  fontSize: "0.75rem",
  fontWeight: 600,
  // 字間は見出し（textStyles.heading）と同じ値に寄せる。
  letterSpacing: "0.05em",
});

// 10件で切った一覧の続きがあることだけを、切った位置に書く。
const sideMore = css({
  alignItems: "center",
  color: "textTertiary",
  display: "inline-flex",
  flexShrink: 0,
  fontSize: "0.75rem",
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
  minH: "24px",
  mt: "xs",
  textDecoration: "underline",
  textUnderlineOffset: "2px",
  transitionDuration: "fast",
  transitionProperty: "color",
  transitionTimingFunction: "standard",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
  },
  _hover: { color: "textPrimary" },
  _pointerCoarse: { minH: "44px" },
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
  _currentPage: { color: "accentText", fontWeight: 600 },
  _pointerCoarse: { minH: "44px" },
});

const tagName = css({
  flex: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

// 件数はピル型バッジにする。現在地の行ではベタ塗りのアクセントへ切り替えて、行の面と区別する。
const countStyle = css({
  bg: "bgSunken",
  borderRadius: "999px",
  color: "textTertiary",
  flexShrink: 0,
  fontSize: "0.75rem",
  fontVariantNumeric: "tabular-nums",
  fontWeight: 500,
  lineHeight: 1.25,
  ms: "auto",
  px: "sm",
  py: "2px",
  transitionDuration: "fast",
  transitionProperty: "background-color, color",
  transitionTimingFunction: "standard",
  "a[aria-current=page] &": { bg: "accentSolid", color: "accentOnSolid" },
});

const accountDivider = css({
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  mt: "lg",
  pt: "lg",
});

// 左下のユーザー行は、他のアプリと同じく押すと自分の設定へ行く行にする。
// 設定の導線はここ 1 か所だけ（歯車はモバイルのタブと同じアイコン）。
const account = css({
  alignItems: "center",
  borderRadius: "8px",
  color: "textPrimary",
  display: "flex",
  gap: "md",
  px: "md",
  py: "sm",
  textDecoration: "none",
  transitionDuration: "fast",
  transitionProperty: "background-color, transform",
  transitionTimingFunction: "standard",
  // 押下の手応えは他の行と同じ 0.97。
  _active: { transform: "scale(0.97)" },
  _currentPage: { bg: "accentSubtle" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
  },
  // hover の規則は currentPage より後ろに出るので、現在地では同じ面のまま一段深くする。
  _hover: {
    bg: "bgHover",
    "&[aria-current=page]": { bg: "accentSubtleHover" },
  },
  _pointerCoarse: { minH: "44px" },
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

const accountGear = css({
  color: "textTertiary",
  flexShrink: 0,
  ms: "auto",
  "a[aria-current=page] &": { color: "accentText" },
});

// 行き先を読み上げに渡す。読み上げ名は見えている文字（名前・メール）を
// 含む必要があるので（label-content-name-mismatch）、aria-label では置き換えない。
const accountHint = visuallyHidden();

// ユーザーを取得できなかったときは、空の行に歯車だけを残さず「設定」を出す。
const accountFallback = css({
  color: "textSecondary",
  fontSize: "0.84375rem",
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
        <Plus aria-hidden="true" nonScalingStroke size={15} />
        新規メモ
      </Link>
      <div className={sidebarScroll}>
        <nav aria-label="メイン">
          <ul className={navList({ currentAnchor: "main" })}>
            <li>
              <Link activeOptions={{ exact: true }} className={navItem} to="/">
                <Home aria-hidden="true" nonScalingStroke size={15} />
                ホーム
              </Link>
            </li>
            <li>
              <Link
                activeOptions={{ exact: true }}
                className={navItem}
                to="/tags"
              >
                <Tag aria-hidden="true" nonScalingStroke size={15} />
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
            <p>
              タグを読み込めませんでした。通信状況を確認して、またお試しください。
            </p>
            <button
              className={tagsRetry}
              onClick={() => {
                void tags.refetch();
              }}
              type="button"
            >
              <RotateCw aria-hidden="true" nonScalingStroke size={13} />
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
            <ol className={navList({ currentAnchor: "tags" })}>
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
                      <span className={srOnly}>{`メモ${tag.memoCount}件`}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>
      <div className={accountDivider}>
        {/*
          `_app` の beforeLoad が me を待ってから描くので、me は必ずある。
          下の `me.data === undefined` は型を閉じるためだけの分岐で、画面の状態ではない。
          設定の導線はユーザー情報を要らないので分岐の外に置く。
        */}
        <Link className={account} to="/settings">
          {me.data === undefined ? null : (
            <>
              <span aria-hidden="true" className={avatar}>
                <User nonScalingStroke size={16} />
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
          <span
            className={me.data === undefined ? accountFallback : accountHint}
          >
            設定
          </span>
          <Settings
            aria-hidden="true"
            className={accountGear}
            nonScalingStroke
            size={17}
          />
        </Link>
      </div>
    </div>
  );
};
