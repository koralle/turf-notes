import { SegmentedControl } from "@turf-notes/ui";
import { Palette } from "lucide-react";
import { css } from "styled-system/css";

import { accountRow, muted, section, sectionTitle } from "../../-lib/styles";
import { useThemePreference } from "./use-theme-preference";

const themeOptions = [
  { id: "light", label: "ライト" },
  { id: "dark", label: "ダーク" },
  { id: "system", label: "システム" },
];

export const ThemeSection = () => {
  const { change, preference } = useThemePreference();

  return (
    <div className={section}>
      <h2 className={sectionTitle}>
        <Palette aria-hidden="true" size={16} />
        外観
      </h2>
      {/* ほかのセクションと同じ「左に説明・右に操作」の行にする。 */}
      <div className={accountRow}>
        <div className={css({ flex: 1, minWidth: 0 })}>
          <div className={muted}>「システム」は端末の設定に従います。</div>
        </div>
        <SegmentedControl
          label="外観"
          onChange={(value) => {
            change(value);
          }}
          options={themeOptions}
          value={preference}
        />
      </div>
    </div>
  );
};
