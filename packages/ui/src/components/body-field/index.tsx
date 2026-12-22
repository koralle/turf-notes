import { memo } from "react";
import { FieldError, Label, TextArea, TextField } from "react-aria-components";
import { css } from "styled-system/css";

import { hiddenLabel } from "../../styles";

const block = css({ display: "block" });

const area = css({
  bg: "surface",
  borderColor: "border",
  borderRadius: "12px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 1px 3px rgb(28 27 23 / 0.05)",
  color: "fg",
  fontSize: "1rem",
  lineHeight: "loose",
  mt: "xl",
  minHeight: { base: "320px", md: "360px" },
  outline: "none",
  p: "xl",
  resize: "vertical",
  textStyle: "body",
  w: "100%",
  _focus: { borderColor: "accent" },
  _focusVisible: {
    borderColor: "accent",
    outline: "2px solid",
    outlineColor: "accent",
    outlineOffset: "1px",
  },
  // 触る端末では 16px を下回らせない（iOS のフォーカス時拡大を防ぐ）。
  _pointerFine: { fontSize: "0.9375rem" },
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
