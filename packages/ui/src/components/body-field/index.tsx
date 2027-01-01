import { memo } from "react";
import { FieldError, Label, TextArea, TextField } from "react-aria-components";
import { css } from "styled-system/css";

import { hiddenLabel } from "../../styles";

const block = css({ display: "block" });

const area = css({
  bg: "bgSurface",
  // 入力欄の境界は操作部品の縁なので、区切り線（borderSubtle）ではなく
  // 3:1 を満たす borderDefault を使う。角丸はタイトル欄と同じ操作部品の段。
  borderColor: "borderDefault",
  borderRadius: "sm",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "xs",
  color: "textPrimary",
  // モバイルの 1rem は iOS の自動ズームの下限（16px）。md 以上は本文の段。
  fontSize: { base: "inputFloor", md: "prose" },
  lineHeight: "loose",
  mt: "xl",
  // oxlint-disable-next-line panda-ui/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  minHeight: { base: "320px", md: "360px" },
  outline: "none",
  p: "xl",
  resize: "vertical",
  textStyle: "body",
  w: "full",
  _focus: { borderColor: "accentBorder" },
  _focusVisible: {
    borderColor: "accentBorder",
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "1px",
  },
});

const errorSpacing = css({ display: "block", mt: "lg" });

/** メモの本文欄。Markdown をそのまま書く。 */
const BodyFieldBase = ({
  error,
  id,
  onChange,
  value,
}: {
  /** 項目のエラー。文言はアプリが決める。 */
  error?: string | undefined;
  /** フォーカス先・エラーの参照に使う。 */
  id: string;
  onChange: (value: string) => void;
  value: string;
}) => (
  <TextField
    className={block}
    id={id}
    isInvalid={error !== undefined}
    onChange={onChange}
    value={value}
  >
    <Label className={hiddenLabel}>本文</Label>
    <TextArea
      className={area}
      name="body"
      placeholder="レースの感想、馬の観察、買い方の反省など"
    />
    <FieldError className={errorSpacing}>{error}</FieldError>
  </TextField>
);

export const BodyField = memo(BodyFieldBase);

BodyField.displayName = "BodyField";
