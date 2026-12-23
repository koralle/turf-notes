import { cva } from "styled-system/css";

/**
 * 現在地の面は行ではなく一覧の `::before` 1枚で描く。現在地の行をアンカーにして
 * （anchor positioning）、行が変わると面だけが次の行へ移動する。面を行の後ろに
 * 置けるので、色・太さの切り替えは行側のまま。
 * アンカーを引けないブラウザでは面を出さず、行そのものを塗る（アンカーは文書全体で
 * 解決されるので、名前は一覧ごとに変える。同じ名前にすると、現在地を持たない側の
 * 一覧がもう一方の一覧の行に引き寄せられる）。
 *
 * 行の高さは文字サイズに追従させない（36px / 28px、指で触る端末では 44px）。
 * 文字は流体で 13〜14px 動くが、行の高さは触れる大きさと一覧の密度で決まる。
 */
export const navList = cva({
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "hair",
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
