import type { RecipeVariantProps } from "styled-system/css";
import { css, sva } from "styled-system/css";
import { token } from "styled-system/tokens";

/**
 * アイコンとラベルを持つボタン。角丸のぶんテキスト側の余白が見た目で狭くなるのを
 * 補い、アイコンを角の丸みと同心円に近づける。
 *
 * 位置と余白は `--py` / `--px` / `--r` だけで決まり、補正量はそこから導く。
 * 子は `:first-child` / `:last-child` で見るので、アイコンが左右どちらでも、無くても、
 * アイコンだけでも同じ規則で効く。
 *
 * pending は loading 用の別部品ではなく、アクションを撃てる部品すべてが持つ状態として扱う。
 */
export const button = sva({
  slots: ["root", "icon", "label"],
  base: {
    root: {
      // ボタンの高さの半分。全丸にしたときの半径で、角で削られる面積を幅へ直すときの分母。
      // `lh` は継承値に頼らず、下の lineHeight で決めている。
      "--pill": "calc(var(--py) + 0.5lh)",
      // 角で削られる面積 r²(1 - π/4) を高さの半分で割った幅。全丸でないときも r で効く。
      "--edge-label": "calc(var(--r) * (1 - pi / 4) * var(--r) / var(--pill))",
      // アイコンの左右の余白を上下と同じにすると、1lh のアイコンの中心が角の丸みの中心と重なる。
      // ただし角丸がアイコンの左端まで届いていないとき（r <= px。turf-notes の radius がこれ）は
      // 角がアイコンに触れないので寄せない。全丸（r = pill）で py - px に一致する。
      "--edge-icon":
        "calc((var(--py) - var(--px)) * clamp(0, (var(--r) - var(--px)) / (var(--pill) - var(--px)), 1))",
      alignItems: "center",
      borderRadius: "var(--r)",
      cursor: "pointer",
      display: "inline-flex",
      fontSize: "xs",
      gap: "var(--py)",
      justifyContent: "center",
      // 幅の伸縮（index.tsx）の途中は、中身のほうが箱より広い。丸から文字がはみ出さないように切る。
      overflow: "hidden",
      paddingBlock: "var(--py)",
      paddingInline: "var(--px)",
      textStyle: "button",
      whiteSpace: "nowrap",
      // lh / cap を知らないブラウザではこの宣言が無効になり、上の gap が残る。
      "@supports (width: 1cap)": {
        gap: "[max(var(--py), var(--px) - (1lh - 1cap) / 2)]",
      },
      // Panda の `_disabled` は `[aria-disabled=true]` も拾う。React Aria は保留中に
      // aria-disabled を立てるので、そのままだと処理中のラベルまで薄くなって読めない。
      "&:disabled, &[data-disabled]": { cursor: "default", opacity: 0.4 },
      _focusVisible: {
        outlineColor: "accent",
        outlineOffset: token("spacing.0.5"),
        outlineStyle: "solid",
        outlineWidth: token("spacing.0.5"),
      },
      "&[data-pending]": { cursor: "progress" },
      // 押した手応え。transform だけなので layout は動かない（隣の要素がずれない）。
      // 動きを減らす設定のときは縮めない（押したことは pending の見た目で分かる）。
      "@media (prefers-reduced-motion: no-preference)": {
        transition: "transform 160ms cubic-bezier(0.23, 1, 0.32, 1)",
        "&[data-pressed]": { transform: "scale(0.97)" },
      },
    },
    icon: {
      flexShrink: 0,
      height: "1lh",
      width: "1lh",
      _first: { marginInlineStart: "var(--edge-icon)" },
      _last: { marginInlineEnd: "var(--edge-icon)" },
      // ボタンの中だけ線を太くする。地の文やナビの中は `src/index.css` の 1.7 のまま
      // （Panda の utilities は base レイヤーより後なので、ここが勝つ）。
      "& svg": {
        display: "block",
        height: "100%",
        strokeWidth: 2,
        width: "100%",
      },
    },
    label: {
      // 伸縮の途中でも文字を組直させない（箱に合わせて縮むと、切られ方が両端で崩れる）。
      flexShrink: 0,
      _first: { marginInlineStart: "var(--edge-label)" },
      _last: { marginInlineEnd: "var(--edge-label)" },
    },
  },
  variants: {
    variant: {
      // 1px の枠はヘアラインなので、rem にせず px のまま置く。
      primary: { root: { bg: "accent", borderWidth: "0" } },
      // 淡い緑の面は白い地に埋もれるので、弱い操作でも枠を持つ。色は文字と同じ accent。
      // `line`（#e7e7ea）だと面との差が 1.17:1 しかなく、境界が読めない。
      weak: {
        root: {
          bg: "accentWeak",
          borderColor: "accent",
          borderStyle: "solid",
          borderWidth: "1px",
        },
      },
      outline: {
        root: {
          bg: "panel",
          borderColor: "line",
          borderStyle: "solid",
          borderWidth: "1px",
        },
      },
      text: { root: { bg: "transparent", borderWidth: "0" } },
    },
    // 色は variant ではなく tone だけが決める。同じプロパティを 2 か所で指定すると、
    // atomic class のどちらが勝つかが class の順序では決まらない（後勝ちにならない）ため。
    tone: {
      accent: { root: { color: "accent" } },
      danger: { root: { color: "danger" } },
      ink: { root: { color: "ink" } },
      muted: { root: { color: "muted" } },
      white: { root: { color: "#fff" } },
    },
  },
  defaultVariants: { variant: "outline" },
});

/**
 * 位置と余白。すべてプリセットの spacing / radii トークンで、px を持たない。
 * Panda 2.6 は variant の中のカスタムプロパティを CSS に出さないので、
 * recipe の variant ではなく `css()` で持つ。
 *
 * 指で押す画面では、size に関係なく同じ余白（0.875rem）にして高さを 44px 以上にする。
 * min-height で高さを足すと `--py` が実際の上下の余白とずれ、アイコンの寄せが
 * 効かなくなる（アイコンだけが縦にずれる）。
 */
export const sizes = {
  // 文字を持たないので、1lh のアイコンに上下と同じだけ左右も足して正方形にする。
  icon: css({
    "--px": { base: token("spacing.3.5"), md: token("spacing.2") },
    "--py": { base: token("spacing.3.5"), md: token("spacing.2") },
    "--r": token("radii.lg"),
  }),
  lg: css({
    "--px": token("spacing.4"),
    "--py": { base: token("spacing.3.5"), md: token("spacing.2") },
    "--r": token("radii.lg"),
  }),
  md: css({
    "--px": token("spacing.3.5"),
    "--py": { base: token("spacing.3.5"), md: token("spacing.1.5") },
    "--r": token("radii.lg"),
  }),
  sm: css({
    "--px": token("spacing.3"),
    "--py": { base: token("spacing.3.5"), md: token("spacing.1") },
    "--r": token("radii.md"),
  }),
};

export type Size = keyof typeof sizes;

/** recipe の variant 名。Panda の `RecipeVariantProps` から引くので、増減でずれない。 */
type Variants = NonNullable<RecipeVariantProps<typeof button>>;

export type Variant = NonNullable<Variants["variant"]>;

export type Tone = NonNullable<Variants["tone"]>;

/** variant ごとの既定の色。tone を渡すと上書きされる。 */
export const defaultTone = {
  outline: "ink",
  primary: "white",
  text: "muted",
  weak: "accent",
} as const satisfies Record<Variant, Tone>;
