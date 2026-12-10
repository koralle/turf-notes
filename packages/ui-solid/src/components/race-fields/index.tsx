import { fromDate, toCalendarDate } from "@internationalized/date";
import { DateField } from "@kobalte/core/date-field";
import { DatePicker } from "@kobalte/core/date-picker";
import { I18nProvider } from "@kobalte/core/i18n";
import { TextField } from "@kobalte/core/text-field";
import { CalendarDays, Flag } from "@lucide/solid";
import { raceNumbers, venues } from "@turf-notes/domain";
import { Show } from "solid-js";
import { css, cx } from "styled-system/css";

import { preventSubmitOnEnter } from "../../lib/draft";
import type { MemoDraftErrors } from "../../lib/validation";
import {
  calendarButton,
  calendarCell,
  calendarGrid,
  calendarHeader,
  calendarHeading,
  calendarNav,
  calendarPopover,
  calendarWeekday,
  dateGroup,
  dateInput,
  dateSegment,
  errorSpacing,
  field,
  fieldStack,
  hiddenLabel,
  hint,
  label,
} from "../../styles";
import { InlineError } from "../inline-error";
import { SelectField } from "../select-field";

const fieldset = css({ border: "none", m: 0, minW: 0, p: 0 });

/** legend は既定で padding を持つので、消してセクション見出しに揃える。 */
const legend = cx(label, css({ p: 0 }));

const keyRow = css({
  display: "grid",
  gap: "6px",
  // レース番号は「11R」とシェブロンが入る幅を確保する。
  gridTemplateColumns: "minmax(0, 1fr) minmax(0, 76px)",
});

const block = css({ display: "block" });

const venueOptions = venues.map((venue) => ({ id: venue, label: venue }));

const raceNumberOptions = raceNumbers.map((number) => ({
  id: String(number),
  label: `${number}R`,
}));

const timeZone = "Asia/Tokyo";

/** 欄もカレンダーもネイティブの Date を持つので、ISO 文字列との間で直す。 */
const toDate = (date: string): Date | null => {
  const ms = Date.parse(`${date}T00:00:00+09:00`);

  return Number.isNaN(ms) ? null : new Date(ms);
};

const toIso = (date: Date): string =>
  toCalendarDate(fromDate(date, timeZone)).toString();

export const RaceFields = (props: {
  errors: MemoDraftErrors;
  ids: {
    date: string;
    name: string;
    number: string;
    venue: string;
  };
  onDateChange: (value: string) => void;
  onNameChange: (value: string) => void;
  onNumberChange: (value: string) => void;
  onVenueChange: (value: string) => void;
  value: { date: string; name: string; number: string; venue: string };
}) => {
  const date = toDate(props.value.date);

  return (
    // ブラウザの言語ではなく画面の言語（日本語）で日付を出す。
    <I18nProvider locale="ja-JP">
      <fieldset class={fieldset}>
        <legend class={legend}>
          <Flag aria-hidden="true" size={12} />
          レース
        </legend>
        {props.errors.race === undefined ? null : (
          <InlineError class={errorSpacing}>{props.errors.race}</InlineError>
        )}
        <div class={fieldStack}>
          {/* id はフォーカス先を引くために外側へ置く。 */}
          <div class={block} id={props.ids.date}>
            <DateField
              onChange={(value: Date | null) => {
                props.onDateChange(value ? toIso(value) : "");
              }}
              {...(date === null ? {} : { value: date })}
              {...(props.errors.raceDate === undefined
                ? {}
                : { validationState: "invalid" })}
            >
              <DateField.Label class={hiddenLabel}>開催日</DateField.Label>
              {props.errors.raceDate === undefined ? null : (
                <DateField.ErrorMessage class={errorSpacing}>
                  {props.errors.raceDate}
                </DateField.ErrorMessage>
              )}
              <DatePicker
                class={dateGroup}
                onChange={(value: Date) => {
                  props.onDateChange(toIso(value));
                }}
                selectionMode="single"
                {...(date === null ? {} : { value: date })}
              >
                <DateField.Input class={dateInput}>
                  {(segment) => (
                    <DateField.Segment
                      class={dateSegment}
                      segment={segment()}
                    />
                  )}
                </DateField.Input>
                <DatePicker.Trigger
                  aria-label="カレンダーを開く"
                  class={calendarButton}
                >
                  <CalendarDays aria-hidden="true" size={14} />
                </DatePicker.Trigger>
                <DatePicker.Portal>
                  <DatePicker.Content class={calendarPopover}>
                    <DatePicker.Calendar>
                      <DatePicker.CalendarHeader class={calendarHeader}>
                        <DatePicker.CalendarPrevTrigger class={calendarNav}>
                          ◀
                        </DatePicker.CalendarPrevTrigger>
                        <DatePicker.CalendarHeading class={calendarHeading} />
                        <DatePicker.CalendarNextTrigger class={calendarNav}>
                          ▶
                        </DatePicker.CalendarNextTrigger>
                      </DatePicker.CalendarHeader>
                      <DatePicker.CalendarBody>
                        <DatePicker.CalendarGrid class={calendarGrid}>
                          <DatePicker.CalendarGridHeader>
                            <DatePicker.CalendarGridHeaderRow>
                              {(day) => (
                                <DatePicker.CalendarGridHeaderCell
                                  class={calendarWeekday}
                                >
                                  {day()}
                                </DatePicker.CalendarGridHeaderCell>
                              )}
                            </DatePicker.CalendarGridHeaderRow>
                          </DatePicker.CalendarGridHeader>
                          <DatePicker.CalendarGridBody>
                            {(weekIndex) => (
                              <DatePicker.CalendarGridBodyRow
                                weekIndex={weekIndex()}
                              >
                                {(cell) => (
                                  <Show when={cell()}>
                                    {(cellDate) => (
                                      <DatePicker.CalendarGridBodyCell
                                        date={cellDate()}
                                      >
                                        <DatePicker.CalendarGridBodyCellTrigger
                                          class={calendarCell}
                                        />
                                      </DatePicker.CalendarGridBodyCell>
                                    )}
                                  </Show>
                                )}
                              </DatePicker.CalendarGridBodyRow>
                            )}
                          </DatePicker.CalendarGridBody>
                        </DatePicker.CalendarGrid>
                      </DatePicker.CalendarBody>
                    </DatePicker.Calendar>
                  </DatePicker.Content>
                </DatePicker.Portal>
              </DatePicker>
            </DateField>
          </div>
          <div class={keyRow}>
            <SelectField
              id={props.ids.venue}
              label="競馬場"
              onChange={props.onVenueChange}
              options={venueOptions}
              placeholder="競馬場"
              value={props.value.venue}
            />
            <SelectField
              id={props.ids.number}
              label="レース番号"
              onChange={props.onNumberChange}
              options={raceNumberOptions}
              placeholder="R"
              value={props.value.number}
            />
          </div>
          <TextField
            class={block}
            id={props.ids.name}
            onChange={props.onNameChange}
            value={props.value.name}
            {...(props.errors.raceName === undefined
              ? {}
              : { validationState: "invalid" })}
          >
            <TextField.Label class={hiddenLabel}>レース名</TextField.Label>
            {props.errors.raceName === undefined ? null : (
              <TextField.ErrorMessage class={errorSpacing}>
                {props.errors.raceName}
              </TextField.ErrorMessage>
            )}
            <TextField.Input
              class={field}
              onKeyDown={preventSubmitOnEnter}
              placeholder="レース名（任意）"
            />
          </TextField>
        </div>
        <div class={hint}>
          レース情報は3つそろえて保存します。そろうとレースページができます
        </div>
      </fieldset>
    </I18nProvider>
  );
};
