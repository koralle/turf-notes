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
import { useFocusModality } from "../../lib/focus-modality";
import { errorSpacing, hiddenLabel } from "../../styles";

const block = css({ display: "block" });

const input = css({
  // 面の色は持たない（透明）。タイトルは紙（`editorCol` の `bgSurface`）の見出しとして地に溶かす
  // （`bgPage` を敷くと紙より沈み、余分な段差が増える）。透明を明示するのは、省略すると
  // ブラウザ既定の入力欄の地（ダークで紙より明るい）が出るため。角丸は操作部品の段のまま。
  bg: "transparent",
  borderRadius: "sm",
  border: "none",
  color: "textPrimary",
  fontSize: "display",
  minH: "touchTarget",
  outline: "none",
  p: "0",
  textStyle: "heading",
  w: "full",
  _focusVisible: {
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "xs",
  },
  "html[data-focus-modality=pointer] &": {
    "&:focus-visible": { outline: "none" },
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
}) => {
  useFocusModality();

  return (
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
      <Text className={hiddenLabel} slot="description">
        タイトルが空のときは、本文の最初の行が見出しになります
      </Text>
    </TextField>
  );
};

export const TitleField = memo(TitleFieldBase);

TitleField.displayName = "TitleField";
