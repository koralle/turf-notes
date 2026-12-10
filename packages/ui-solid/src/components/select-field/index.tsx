import { Select } from "@kobalte/core/select";
import { ChevronDown } from "@lucide/solid";
import { css } from "styled-system/css";

import {
  hiddenLabel,
  listBox,
  listItem,
  popover,
  selectChevron,
  selectTrigger,
  selectValue,
} from "../../styles";

const root = css({ display: "block", w: "100%" });

export interface SelectOption {
  id: string;
  label: string;
}

export const SelectField = (props: {
  id: string;
  label: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder: string;
  value: string;
}) => {
  // 空選択のときだけ出す文言だが、親の式を毎回読めるよう先に受け取る（値は静的）。
  const { placeholder } = props;

  return (
    <Select
      class={root}
      onChange={(option) => {
        /* v8 ignore next -- @preserve 選択解除を出していないので null は来ない（型を満たすためだけの分岐） */
        props.onChange(option?.id ?? "");
      }}
      optionTextValue="label"
      optionValue="id"
      options={props.options}
      value={props.options.find((option) => option.id === props.value) ?? null}
      itemComponent={(itemProps) => (
        <Select.Item class={listItem} item={itemProps.item}>
          {itemProps.item.rawValue.label}
        </Select.Item>
      )}
    >
      <Select.Label class={hiddenLabel}>{props.label}</Select.Label>
      <Select.Trigger class={selectTrigger} id={props.id}>
        <span class={selectValue}>
          {props.options.find((option) => option.id === props.value)?.label ??
            placeholder}
        </span>
        <ChevronDown aria-hidden="true" class={selectChevron} size={12} />
      </Select.Trigger>
      <Select.Portal>
        <Select.Content class={popover}>
          <Select.Listbox class={listBox} />
        </Select.Content>
      </Select.Portal>
    </Select>
  );
};
