import type { CalendarDate } from "@internationalized/date";
import { parseDate } from "@internationalized/date";
import { raceNumbers, venues } from "@turf-notes/domain";
import { CalendarDays, ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { memo } from "react";
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  DateInput,
  DatePicker,
  DateSegment,
  FieldError,
  Group,
  Heading,
  I18nProvider,
  Input,
  Label,
  Popover,
  TextField,
} from "react-aria-components";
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
  gap: "sm",
  // レース番号は「11R」とシェブロンが入る幅を確保する。
  gridTemplateColumns: "minmax(0, 1fr) minmax(0, 76px)",
});

const block = css({ display: "block" });

const clearOptionId = "__none__";

const venueOptions = [
  { id: clearOptionId, label: "選択しない" },
  ...venues.map((venue) => ({ id: venue, label: venue })),
];

const raceNumberOptions = [
  { id: clearOptionId, label: "選択しない" },
  ...raceNumbers.map((number) => ({
    id: String(number),
    label: `${number}R`,
  })),
];

const toCalendarDate = (date: string): CalendarDate | null => {
  try {
    return parseDate(date);
  } catch {
    return null;
  }
};

const RaceFieldsBase = ({
  errors,
  ids,
  onDateChange,
  onNameChange,
  onNumberChange,
  onVenueChange,
  value,
}: {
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
}) => (
  // ブラウザの言語ではなく画面の言語（日本語）で日付を出す。
  <I18nProvider locale="ja-JP">
    <fieldset className={fieldset}>
      <legend className={legend}>
        <Flag aria-hidden="true" size={12} />
        レース
      </legend>
      {errors.race === undefined ? null : (
        <InlineError className={errorSpacing}>{errors.race}</InlineError>
      )}
      <div className={fieldStack}>
        {/* id はフォーカス先を引くために外側へ置く（RAC は id を内部に降ろさない）。 */}
        <div className={block} id={ids.date}>
          <DatePicker
            className={block}
            isInvalid={errors.raceDate !== undefined}
            onChange={(date) => {
              onDateChange(date?.toString() ?? "");
            }}
            value={toCalendarDate(value.date)}
          >
            <Label className={hiddenLabel}>開催日</Label>
            {errors.raceDate === undefined ? null : (
              <FieldError className={errorSpacing}>
                {errors.raceDate}
              </FieldError>
            )}
            <Group className={dateGroup}>
              <DateInput className={dateInput}>
                {(segment) => (
                  <DateSegment className={dateSegment} segment={segment} />
                )}
              </DateInput>
              <Button aria-label="カレンダーを開く" className={calendarButton}>
                <CalendarDays aria-hidden size={14} />
              </Button>
            </Group>
            {/* Popover は role="dialog" を出す。名前がないと支援技術では「ダイアログ」とだけ読まれる。 */}
            <Popover aria-label="日付を選択" className={calendarPopover}>
              <Calendar>
                <header className={calendarHeader}>
                  <Button
                    aria-label="前月"
                    className={calendarNav}
                    slot="previous"
                  >
                    <ChevronLeft aria-hidden="true" size={14} />
                  </Button>
                  <Heading className={calendarHeading} />
                  <Button aria-label="次月" className={calendarNav} slot="next">
                    <ChevronRight aria-hidden="true" size={14} />
                  </Button>
                </header>
                <CalendarGrid className={calendarGrid}>
                  <CalendarGridHeader>
                    {(day) => (
                      <CalendarHeaderCell className={calendarWeekday}>
                        {day}
                      </CalendarHeaderCell>
                    )}
                  </CalendarGridHeader>
                  <CalendarGridBody>
                    {(date) => (
                      <CalendarCell className={calendarCell} date={date} />
                    )}
                  </CalendarGridBody>
                </CalendarGrid>
              </Calendar>
            </Popover>
          </DatePicker>
        </div>
        <div className={keyRow}>
          <SelectField
            id={ids.venue}
            label="競馬場"
            onChange={(venue) => {
              onVenueChange(venue === clearOptionId ? "" : venue);
            }}
            options={venueOptions}
            placeholder="競馬場"
            value={value.venue}
          />
          <SelectField
            id={ids.number}
            label="レース番号"
            onChange={(number) => {
              onNumberChange(number === clearOptionId ? "" : number);
            }}
            options={raceNumberOptions}
            placeholder="R"
            value={value.number}
          />
        </div>
        <TextField
          className={block}
          id={ids.name}
          isInvalid={errors.raceName !== undefined}
          onChange={onNameChange}
          value={value.name}
        >
          <Label className={hiddenLabel}>レース名</Label>
          {errors.raceName === undefined ? null : (
            <FieldError className={errorSpacing}>{errors.raceName}</FieldError>
          )}
          <Input
            className={field}
            onKeyDown={preventSubmitOnEnter}
            placeholder="レース名（任意）"
          />
        </TextField>
      </div>
      <div className={hint}>
        レース情報は3つそろえて保存します。そろうとレースページができます
      </div>
    </fieldset>
  </I18nProvider>
);

export const RaceFields = memo(RaceFieldsBase);

RaceFields.displayName = "RaceFields";
