import { memo } from "react";
import {
  FieldError,
  Input,
  Label,
  Text,
  TextField,
} from "react-aria-components";
import { css } from "styled-system/css";

import { preventSubmitOnEnter } from "../../lib/draft";
import { errorSpacing, hiddenLabel, hint } from "../../styles";

const block = css({ display: "block" });

const input = css({
  bg: "bgPage",
  // 塗る面なので角丸は要る。紙（md）の中に余白ぶん浮かせて置くので操作部品の段。
  borderRadius: "sm",
  border: "none",
  color: "textPrimary",
  fontSize: "display",
  outline: "none",
  p: "0",
  textStyle: "heading",
  w: "100%",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "4px",
  },
  _placeholder: { color: "textTertiary" },
});

/** メモのタイトル欄。空でも保存できるので、必須の印は出さない。 */
const TitleFieldBase = ({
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
    <Label className={hiddenLabel}>タイトル</Label>
    <Input
      className={input}
      name="title"
      onKeyDown={preventSubmitOnEnter}
      placeholder="タイトル（任意）"
    />
    <FieldError className={errorSpacing}>{error}</FieldError>
    <Text className={hint} slot="description">
      本文は Markdown。タイトルが空なら本文の1行目が見出しになる
    </Text>
  </TextField>
);

export const TitleField = memo(TitleFieldBase);

TitleField.displayName = "TitleField";
