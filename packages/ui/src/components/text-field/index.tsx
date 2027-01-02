import type { ComponentProps, FocusEvent, ReactNode } from "react";
import {
  FieldError,
  Input,
  Label,
  Text,
  TextField as AriaTextField,
} from "react-aria-components";
import { css, cx } from "styled-system/css";

import { field, hiddenLabel } from "../../styles";

const block = css({ display: "block" });

const visibleLabel = css({
  display: "block",
  fontSize: "meta",
});

const inputWithMargin = css({ mt: "sm" });

const hintStyle = css({
  color: "textTertiary",
  display: "block",
  fontSize: "meta",
  mt: "sm",
});

const errorStyle = css({ color: "dangerText", display: "block", mt: "sm" });

/** エラー中は欄自体も赤枠＋薄い赤地にする（Discord / ソフィBe のログイン欄と同じ見せ方）。 */
// エラー文の色は errorStyle（FieldError 側）が持つ。
const errorInput = css({ bg: "dangerSubtle", borderColor: "dangerBorder" });

export interface TextFieldProps {
  /** アプリ側のフォーム（conform等）とつなぐときに渡す。 */
  ariaDescribedBy?: string | undefined;
  ariaInvalid?: boolean | undefined;
  "aria-label"?: string | undefined;
  autoComplete?: string | undefined;
  /** 開いた直後に欄へフォーカスする（ダイアログ内の名前欄など）。 */
  autoFocus?: boolean | undefined;
  className?: string | undefined;
  defaultValue?: string | undefined;
  error?: ReactNode | undefined;
  errorId?: string | undefined;
  hint?: string | undefined;
  id?: string | undefined;
  inputMode?: "email" | "text" | "search" | "tel" | "url" | undefined;
  isDisabled?: boolean | undefined;
  label?: string | undefined;
  name?: string | undefined;
  /** フォーカスが欄を離れたとき。検証を「触ったあと」に寄せたい呼び出し側が使う。 */
  onBlur?: ((event: FocusEvent) => void) | undefined;
  onChange?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  required?: boolean | undefined;
  spellCheck?: boolean | undefined;
  type?: string | undefined;
  value?: string | undefined;
}

type RootAttributes = Pick<
  ComponentProps<typeof AriaTextField>,
  | "autoFocus"
  | "defaultValue"
  | "id"
  | "isDisabled"
  | "isRequired"
  | "onBlur"
  | "onChange"
  | "value"
>;

const rootAttributesOf = (props: TextFieldProps): RootAttributes => {
  const result: RootAttributes = {};

  if (props.autoFocus !== undefined) {
    result.autoFocus = props.autoFocus;
  }

  if (props.defaultValue !== undefined) {
    result.defaultValue = props.defaultValue;
  }

  if (props.id !== undefined) {
    result.id = props.id;
  }

  if (props.isDisabled !== undefined) {
    result.isDisabled = props.isDisabled;
  }

  if (props.onBlur !== undefined) {
    result.onBlur = props.onBlur;
  }

  if (props.required !== undefined) {
    result.isRequired = props.required;
  }

  if (props.onChange !== undefined) {
    result.onChange = props.onChange;
  }

  if (props.value !== undefined) {
    result.value = props.value;
  }

  return result;
};

const FieldInput = (props: TextFieldProps) => (
  <Input
    {...(props.ariaDescribedBy === undefined
      ? {}
      : { "aria-describedby": props.ariaDescribedBy })}
    {...(props.ariaInvalid === undefined
      ? {}
      : { "aria-invalid": props.ariaInvalid })}
    {...(props["aria-label"] === undefined
      ? {}
      : { "aria-label": props["aria-label"] })}
    {...(props.autoComplete === undefined
      ? {}
      : { autoComplete: props.autoComplete })}
    className={cx(
      field,
      props.label !== undefined && inputWithMargin,
      props.error !== undefined && errorInput
    )}
    {...(props.inputMode === undefined ? {} : { inputMode: props.inputMode })}
    {...(props.name === undefined ? {} : { name: props.name })}
    {...(props.placeholder === undefined
      ? {}
      : { placeholder: props.placeholder })}
    {...(props.required === undefined ? {} : { required: props.required })}
    {...(props.spellCheck === undefined
      ? {}
      : { spellCheck: props.spellCheck })}
    {...(props.type === undefined ? {} : { type: props.type })}
  />
);

const FieldLabel = ({
  label,
  name,
  ariaLabel,
}: {
  label: string | undefined;
  name: string | undefined;
  ariaLabel: string | undefined;
}) => {
  if (label !== undefined) {
    return <Label className={visibleLabel}>{label}</Label>;
  }

  if (ariaLabel === undefined) {
    return <Label className={hiddenLabel}>{name ?? "入力欄"}</Label>;
  }

  return null;
};

/**
 * 1行入力の土台。ラベル・エラー・ヒントの並びと入力欄の見た目をここに寄せ、
 * 値と制御はアプリ側に残す。タイトル／本文欄もこの土台の上に立つ。
 */
export const TextField = (props: TextFieldProps) => (
  <AriaTextField
    className={
      props.className === undefined ? block : cx(block, props.className)
    }
    isInvalid={props.error !== undefined}
    {...rootAttributesOf(props)}
  >
    <FieldLabel
      ariaLabel={props["aria-label"]}
      label={props.label}
      name={props.name}
    />
    <FieldInput {...props} />
    {props.error === undefined ? null : (
      <FieldError
        className={errorStyle}
        {...(props.errorId === undefined ? {} : { id: props.errorId })}
      >
        {props.error}
      </FieldError>
    )}
    {props.hint === undefined ? null : (
      <Text className={hintStyle} slot="description">
        {props.hint}
      </Text>
    )}
  </AriaTextField>
);
