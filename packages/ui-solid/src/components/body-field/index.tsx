import { TextField } from "@kobalte/core/text-field";
import { css } from "styled-system/css";

import { hiddenLabel } from "../../styles";

const block = css({ display: "block" });

const area = css({
  borderColor: "line",
  borderRadius: "8px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "ink",
  fontSize: { base: "16px", md: "14px" },
  mt: "18px",
  minHeight: { base: "320px", md: "360px" },
  outline: "none",
  p: "14px",
  resize: { base: "none", md: "vertical" },
  textStyle: "body",
  w: "100%",
  _focus: { borderColor: "accent" },
});

const errorSpacing = css({ display: "block", mt: "12px" });

/** メモの本文欄。Markdown をそのまま書く。 */
export const BodyField = (props: {
  /** 項目のエラー。文言はアプリが決める。 */
  error?: string | undefined;
  /** フォーカス先・エラーの参照に使う。 */
  id: string;
  onChange: (value: string) => void;
  value: string;
}) => (
  <TextField
    class={block}
    id={props.id}
    onChange={props.onChange}
    value={props.value}
    {...(props.error === undefined ? {} : { validationState: "invalid" })}
  >
    <TextField.Label class={hiddenLabel}>本文</TextField.Label>
    <TextField.ErrorMessage class={errorSpacing}>
      {props.error}
    </TextField.ErrorMessage>
    <TextField.TextArea
      class={area}
      name="body"
      placeholder="レースの感想、馬の観察、買い方の反省など"
    />
  </TextField>
);
