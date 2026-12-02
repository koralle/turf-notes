import { venues } from "@turf-notes/domain";
import { css } from "styled-system/css";

import { field, fieldStack, hint, label } from "./styles";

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
      <input
        aria-label="開催日"
        name="raceDate"
        className={field}
        onChange={(event) => {
          onDateChange(event.target.value);
        }}
        type="date"
        value={date}
      />
      <div
        className={css({
          display: "grid",
          gap: "6px",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 64px)",
        })}
      >
        <select
          aria-label="競馬場"
          name="venue"
          className={field}
          onChange={(event) => {
            onVenueChange(event.target.value);
          }}
          value={venue}
        >
          <option value="">競馬場</option>
          {venues.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          aria-label="レース番号"
          name="raceNumber"
          className={field}
          onChange={(event) => {
            onNumberChange(event.target.value);
          }}
          value={number}
        >
          <option value="">R</option>
          {Array.from({ length: 12 }, (_, index) => index + 1).map((item) => (
            <option key={item} value={String(item)}>
              {item}R
            </option>
          ))}
        </select>
      </div>
      <input
        aria-label="レース名"
        name="raceName"
        className={field}
        onChange={(event) => {
          onNameChange(event.target.value);
        }}
        placeholder="レース名（任意）"
        value={name}
      />
    </div>
    <div className={hint}>
      レース情報は3つそろえて保存します。そろうとレースページができます
    </div>
  </section>
);
