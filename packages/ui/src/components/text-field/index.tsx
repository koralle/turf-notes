import type { ReactNode } from "react";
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
  fontSize: "12px",
});

const inputWithMargin = css({ mt: "6px" });

const hintStyle = css({
  color: "fgFaint",
  display: "block",
  fontSize: "11.5px",
  mt: "6px",
});

const errorStyle = css({ display: "block", mt: "6px" });

export interface TextFieldProps {
  /** アプリ側のフォーム（conform等）とつなぐときに渡す。 */
  ariaDescribedBy?: string | undefined;
  ariaInvalid?: boolean | undefined;
  "aria-label"?: string | undefined;
  autoComplete?: string | undefined;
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
  onChange?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  required?: boolean | undefined;
  spellCheck?: boolean | undefined;
  type?: string | undefined;
  value?: string | undefined;
}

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
    className={props.label === undefined ? field : cx(field, inputWithMargin)}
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

/**
 * 1行入力の土台。ラベル・エラー・ヒントの並びと入力欄の見た目をここに寄せ、
 * 値と制御はアプリ側に残す。タイトル／本文欄もこの土台の上に立つ。
 */
export const TextField = (props: TextFieldProps) => (
  <AriaTextField
    className={
      props.className === undefined ? block : cx(block, props.className)
    }
    {...(props.defaultValue === undefined
      ? {}
      : { defaultValue: props.defaultValue })}
    {...(props.id === undefined ? {} : { id: props.id })}
    {...(props.isDisabled === undefined
      ? {}
      : { isDisabled: props.isDisabled })}
    isInvalid={props.error !== undefined}
    {...(props.required === undefined ? {} : { isRequired: props.required })}
    {...(props.onChange === undefined ? {} : { onChange: props.onChange })}
    {...(props.value === undefined ? {} : { value: props.value })}
  >
    {props.label === undefined ? null : (
      <Label className={visibleLabel}>{props.label}</Label>
    )}
    {props.label === undefined && props["aria-label"] === undefined ? (
      <Label className={hiddenLabel}>{props.name ?? "入力欄"}</Label>
    ) : null}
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
