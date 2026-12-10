import { TextField } from "@kobalte/core/text-field";
import { css } from "styled-system/css";

import { preventSubmitOnEnter } from "../../lib/draft";
import { errorSpacing, hiddenLabel } from "../../styles";

const block = css({ display: "block" });

const input = css({
  bg: "bg",
  border: "none",
  color: "ink",
  fontSize: { base: "19px", md: "21px" },
  outline: "none",
  p: "0",
  textStyle: "heading",
  w: "100%",
  _placeholder: { color: "faint" },
});

const hint = css({
  color: "faint",
  display: "block",
  fontSize: "11.5px",
  mt: "6px",
});

/** メモのタイトル欄。空でも保存できるので、必須の印は出さない。 */
export const TitleField = (props: {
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
    <TextField.Label class={hiddenLabel}>タイトル</TextField.Label>
    <TextField.ErrorMessage class={errorSpacing}>
      {props.error}
    </TextField.ErrorMessage>
    <TextField.Input
      class={input}
      name="title"
      onKeyDown={preventSubmitOnEnter}
      placeholder="タイトル（任意）"
    />
    <TextField.Description class={hint}>
      本文は Markdown。タイトルが空なら本文の1行目が見出しになる
    </TextField.Description>
  </TextField>
);
