import type { TagKind } from "@turf-notes/domain";
import { css } from "styled-system/css";

/** チップの形の共通部分。種類ごとの色は `tagChipClassOf` が足す。 */
const base = {
  alignItems: "center",
  borderRadius: "999px",
  display: "inline-flex",
  fontSize: "11.5px",
  fontWeight: 600,
  gap: "5px",
  px: "9px",
  py: "3px",
} as const;

/** 種類色の淡い面＋濃い文字。ドットだけでは種類が見分けづらいので面ごと色づける（Notion のタグ表示）。 */
export const tagChipClassOf = {
  horse: css({ ...base, bg: "horseSubtle", color: "horse" }),
  person: css({ ...base, bg: "personSubtle", color: "person" }),
  theme: css({ ...base, bg: "themeSubtle", color: "theme" }),
} satisfies Record<TagKind, string>;

export const tagDotClass = css({
  borderRadius: "999px",
  flex: "0 0 5px",
  h: "5px",
  w: "5px",
});
