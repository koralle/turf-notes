import type { TagKind } from "@turf-notes/domain";
import { css } from "styled-system/css";

/** チップの形の共通部分。種類ごとの色は `tagChipClassOf` が足す。 */
const base = {
  alignItems: "center",
  borderRadius: "999px",
  display: "inline-flex",
  fontSize: "0.71875rem",
  fontWeight: 600,
  gap: "sm",
  // 長いタグ名でも行からはみ出さない（折り返す）。
  maxWidth: "100%",
  overflowWrap: "anywhere",
  px: "md",
  py: "xs",
} as const;

/** 種類色の淡い面＋濃い文字。ドットだけでは種類が見分けづらいので面ごと色づける（Notion のタグ表示）。 */
const colorStyle = {
  horse: { bg: "horseSubtle", color: "horse" },
  person: { bg: "personSubtle", color: "person" },
  theme: { bg: "themeSubtle", color: "theme" },
} as const;

/**
 * 形を持たない（余白を子が持つ）チップ用の色だけのクラス。
 * モーダル内の候補チップは中身がボタンなので、形は呼び出し側が持つ。
 */
export const tagChipColorOf = {
  horse: css(colorStyle.horse),
  person: css(colorStyle.person),
  theme: css(colorStyle.theme),
} satisfies Record<TagKind, string>;

export const tagChipClassOf = {
  horse: css({ ...base, ...colorStyle.horse }),
  person: css({ ...base, ...colorStyle.person }),
  theme: css({ ...base, ...colorStyle.theme }),
} satisfies Record<TagKind, string>;

export const tagDotClass = css({
  borderRadius: "999px",
  flex: "0 0 5px",
  h: "5px",
  w: "5px",
});
