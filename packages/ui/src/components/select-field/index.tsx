import { ChevronDown } from "lucide-react";
import {
  Button,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
} from "react-aria-components";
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

export const SelectField = ({
  id,
  isDisabled,
  label,
  onChange,
  options,
  placeholder,
  value,
}: {
  id: string;
  isDisabled?: boolean | undefined;
  label: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder: string;
  value: string;
}) => (
  <Select
    className={root}
    {...(isDisabled === undefined ? {} : { isDisabled })}
    id={id}
    onChange={(key) => {
      /* v8 ignore next -- @preserve 選択解除を出していないので null は来ない（型を満たすためだけの分岐） */
      onChange(key === null ? "" : String(key));
    }}
    placeholder={placeholder}
    value={value === "" ? null : value}
  >
    <Label className={hiddenLabel}>{label}</Label>
    <Button className={selectTrigger}>
      <SelectValue className={selectValue} />
      <ChevronDown aria-hidden="true" className={selectChevron} size={12} />
    </Button>
    <Popover className={popover}>
      <ListBox className={listBox} items={options}>
        {(item) => (
          <ListBoxItem className={listItem} id={item.id} textValue={item.label}>
            {item.label}
          </ListBoxItem>
        )}
      </ListBox>
    </Popover>
  </Select>
);
