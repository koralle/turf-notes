import { RadioButton, RadioField, RadioGroup } from "react-aria-components";
import { css } from "styled-system/css";

/**
 * 帯の見た目。カード内のほかの操作（subtle のボタン）と同じく、地を敷いて
 * 選択中だけ accentSubtle で塗る。枠は持たない（カードの 1px の境界と競わせない）。
 * 角丸は外側 = 内側 + 余白。外側 `sm`(8) − 余白 `hair`(2) = 6 なので、
 * 内側は段の中で最も近い下の `xs`(4) を使う。
 */
const group = css({
  bg: "bgSunken",
  borderRadius: "sm",
  display: "flex",
  gap: "hair",
  p: "hair",
  w: { base: "100%", md: "auto" },
});

/** 帯の1区画。幅は帯の幅に合わせて縮む（`md` 以上は内容幅）。 */
const field = css({ display: "flex", flex: { base: 1, md: "0 0 auto" } });

/**
 * 区画の見た目。ラジオ（`role="radio"`）として組み、選択は「塗り＋太さ」の
 * 2つで示す（色だけに意味を持たせない）。
 */
const segment = css({
  alignItems: "center",
  borderRadius: "xs",
  color: "textSecondary",
  cursor: "pointer",
  display: "flex",
  flex: 1,
  fontSize: "ui",
  // 未選択は 400。選択中（700）との太さの差で選択を示す。
  fontWeight: "normal",
  justifyContent: "center",
  minH: { base: "44px", md: "36px" },
  px: { base: "md", md: "2xl" },
  transitionDuration: "faster",
  transitionProperty: "background-color, color, transform",
  transitionTimingFunction: "standard",
  "&[data-pressed]": { transform: "scale(0.97)" },
  "&[data-selected]": {
    bg: "accentSubtle",
    color: "accentText",
    fontWeight: "bold",
  },
  // _hover は実ポインタのときだけ当たる。選択中は hover でも塗りを保つ
  // （data-selected と _hover は詳細度が同じなので、この規則で上書きする）。
  "&[data-selected]:hover": { bg: "accentSubtle", color: "accentText" },
  "&[data-focus-visible]": {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _hover: { bg: "bgHover", color: "textPrimary" },
  _pointerCoarse: { minH: "44px" },
});

export interface SegmentedControlProps {
  /** 帯の名前。見た目には出さず、読み上げと操作の対象にする。 */
  label: string;
  onChange: (id: string) => void;
  options: { id: string; label: string }[];
  value: string;
}

/**
 * 3択程度の排他の選択肢を横並びの帯で選ぶ。ラジオなので、`←→` は選択も動かす。
 */
export const SegmentedControl = ({
  label,
  onChange,
  options,
  value,
}: SegmentedControlProps) => (
  <RadioGroup
    aria-label={label}
    className={group}
    onChange={onChange}
    orientation="horizontal"
    value={value}
  >
    {options.map((option) => (
      <RadioField className={field} key={option.id} value={option.id}>
        <RadioButton className={segment}>{option.label}</RadioButton>
      </RadioField>
    ))}
  </RadioGroup>
);
