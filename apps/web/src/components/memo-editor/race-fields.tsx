import { parseDate } from "@internationalized/date";
import { venues } from "@turf-notes/domain";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  Button as RacButton,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarHeading,
  DateInput,
  DatePicker,
  DateSegment,
  Dialog,
  Group,
  Input,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  TextField,
} from "react-aria-components";
import { css, cx } from "styled-system/css";

import { field, fieldStack, hint, label } from "./styles";

/** `field` の枠はそのまま使い、中に並ぶセグメント用の箱として使う。 */
const dateGroup = css({ alignItems: "center", display: "flex", gap: "4px" });

const segments = css({ display: "flex", gap: "1px" });

const segment = css({
  borderRadius: "3px",
  color: "ink",
  px: "2px",
  _focus: { bg: "accent", color: "panel", outline: "none" },
  "&[data-placeholder]": { color: "faint" },
});

const focusRing = {
  outlineColor: "accent",
  outlineOffset: "2px",
  outlineStyle: "solid",
  outlineWidth: "2px",
};

const openButton = css({
  color: "faint",
  cursor: "pointer",
  display: "grid",
  ml: "auto",
  placeItems: "center",
  _focusVisible: focusRing,
});

/** 日付・選択のどちらのポップオーバーも使う器。余白だけ用途ごとに足す。 */
const popover = css({
  bg: "panel",
  borderColor: "line",
  borderRadius: "8px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 8px 24px rgb(0 0 0 / 0.1)",
  zIndex: 10,
});

const calendarPopover = css({ p: "10px" });

/** 選択のポップオーバーはトリガーと同じ幅を下回らない（Popover が入れる変数）。 */
const listPopover = css({ minW: "var(--trigger-width)", p: "4px" });

const selectButton = css({
  alignItems: "center",
  bg: "panel",
  color: "ink",
  cursor: "pointer",
  display: "flex",
  gap: "4px",
  justifyContent: "space-between",
  textAlign: "left",
  _focusVisible: focusRing,
});

const selectValue = css({
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  "&[data-placeholder]": { color: "faint" },
});

const listBox = css({
  display: "grid",
  gap: "2px",
  maxH: "240px",
  outline: "none",
  overflowY: "auto",
});

const listItem = css({
  borderRadius: "4px",
  cursor: "pointer",
  fontSize: "12.5px",
  outline: "none",
  px: "8px",
  py: "5px",
  "&[data-focused]": { bg: "chip" },
  "&[data-selected]": { color: "accent", fontWeight: "bold" },
});

const calendar = css({
  display: "grid",
  gap: "6px",
  "& header": {
    alignItems: "center",
    display: "flex",
    justifyContent: "space-between",
  },
  "& th": { color: "faint", fontSize: "10px", fontWeight: "normal" },
  "& td": { p: 0 },
});

const navButton = css({
  borderRadius: "4px",
  color: "muted",
  cursor: "pointer",
  display: "grid",
  h: "22px",
  placeItems: "center",
  w: "22px",
  _focusVisible: focusRing,
  _hover: { bg: "chip" },
});

const cell = css({
  borderRadius: "4px",
  cursor: "pointer",
  fontSize: "12px",
  h: "26px",
  textAlign: "center",
  w: "26px",
  _focusVisible: focusRing,
  _hover: { bg: "chip" },
  _selected: { bg: "accent", color: "panel" },
  _today: { color: "accent", fontWeight: "bold" },
  "&[data-outside-month]": { color: "faint" },
});

/** レースの3つ組とレース名。3つそろったときだけレースページができる。 */
export const RaceFields = ({
  date,
  name,
  number,
  onDateChange,
  onNameChange,
  onNumberChange,
  onVenueChange,
  venue,
}: {
  date: string;
  name: string;
  number: string;
  onDateChange: (value: string) => void;
  onNameChange: (value: string) => void;
  onNumberChange: (value: string) => void;
  onVenueChange: (value: string) => void;
  venue: string;
}) => (
  <section>
    <div className={label}>レース</div>
    <div className={fieldStack}>
      <DatePicker
        aria-label="開催日"
        name="raceDate"
        onChange={(value) => {
          onDateChange(value?.toString() ?? "");
        }}
        value={date === "" ? null : parseDate(date)}
      >
        <Group className={cx(field, dateGroup)}>
          <DateInput className={segments}>
            {(item) => <DateSegment className={segment} segment={item} />}
          </DateInput>
          <RacButton className={openButton}>
            <CalendarDays aria-hidden size={14} />
          </RacButton>
        </Group>
        <Popover className={cx(popover, calendarPopover)}>
          <Dialog>
            <Calendar className={calendar}>
              <header>
                <RacButton className={navButton} slot="previous">
                  <ChevronLeft aria-hidden size={13} />
                </RacButton>
                <CalendarHeading />
                <RacButton className={navButton} slot="next">
                  <ChevronRight aria-hidden size={13} />
                </RacButton>
              </header>
              <CalendarGrid>
                <CalendarGridHeader>
                  {(day) => <CalendarHeaderCell>{day}</CalendarHeaderCell>}
                </CalendarGridHeader>
                <CalendarGridBody>
                  {(value) => <CalendarCell className={cell} date={value} />}
                </CalendarGridBody>
              </CalendarGrid>
            </Calendar>
          </Dialog>
        </Popover>
      </DatePicker>
      <div
        className={css({
          display: "grid",
          gap: "6px",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 64px)",
        })}
      >
        <Select
          aria-label="競馬場"
          name="venue"
          onChange={(key) => {
            onVenueChange(key === null ? "" : String(key));
          }}
          placeholder="競馬場"
          value={venue === "" ? null : venue}
        >
          <RacButton className={cx(field, selectButton)}>
            <SelectValue className={selectValue} />
            <ChevronDown aria-hidden size={13} />
          </RacButton>
          <Popover className={cx(popover, listPopover)}>
            <ListBox className={listBox}>
              {venues.map((item) => (
                <ListBoxItem className={listItem} id={item} key={item}>
                  {item}
                </ListBoxItem>
              ))}
            </ListBox>
          </Popover>
        </Select>
        <Select
          aria-label="レース番号"
          name="raceNumber"
          onChange={(key) => {
            onNumberChange(key === null ? "" : String(key));
          }}
          placeholder="R"
          value={number === "" ? null : number}
        >
          <RacButton className={cx(field, selectButton)}>
            <SelectValue className={selectValue} />
            <ChevronDown aria-hidden size={13} />
          </RacButton>
          <Popover className={cx(popover, listPopover)}>
            <ListBox className={listBox}>
              {Array.from({ length: 12 }, (_, index) => index + 1).map(
                (item) => (
                  <ListBoxItem
                    className={listItem}
                    id={String(item)}
                    key={item}
                  >
                    {item}R
                  </ListBoxItem>
                )
              )}
            </ListBox>
          </Popover>
        </Select>
      </div>
      <TextField aria-label="レース名" onChange={onNameChange} value={name}>
        <Input
          className={field}
          name="raceName"
          placeholder="レース名（任意）"
        />
      </TextField>
    </div>
    <div className={hint}>
      レース情報は3つそろえて保存します。そろうとレースページができます
    </div>
  </section>
);
