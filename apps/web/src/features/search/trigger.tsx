import { Button } from "@turf-notes/ui";
import { Search } from "lucide-react";
import { startTransition } from "react";
import { css } from "styled-system/css";

import { useShortcutLabel } from "./use-shortcut-label";

// 口は入力欄と同じ形の面にして、押すと検索が開くと分かるようにする。
const trigger = css({
  bg: "bgSurface",
  borderColor: "borderDefault",
  borderRadius: "10px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textTertiary",
  fontWeight: "normal",
  gap: "md",
  minH: "44px",
  px: "lg",
  py: 0,
  textAlign: "left",
  w: "100%",
  _hover: {
    bg: "bgSurface",
    borderColor: "accentBorder",
    color: "textSecondary",
  },
  "@media (pointer: fine) and (min-width: 768px)": { minH: "36px" },
});

const triggerLabel = css({ flex: 1 });

const triggerIcon = css({
  color: "textTertiary",
  display: "flex",
  flexShrink: 0,
});

const shortcut = css({
  bg: "bgPage",
  borderColor: "borderSubtle",
  borderRadius: "6px",
  borderStyle: "solid",
  borderWidth: "1px",
  color: "textTertiary",
  fontFamily: "inherit",
  fontSize: "meta",
  fontVariantNumeric: "tabular-nums",
  px: "sm",
  py: "hair",
  _empty: { display: "none" },
  _pointerCoarse: { display: "none" },
});

/** サイドバーやホーム上部に置く検索の口。 */
export const SearchTrigger = ({ onOpen }: { onOpen: () => void }) => {
  const label = useShortcutLabel();

  return (
    <Button
      aria-haspopup="dialog"
      className={trigger}
      onPress={() => {
        startTransition(() => {
          onOpen();
        });
      }}
      variant="ghost"
    >
      <Search
        aria-hidden="true"
        className={triggerIcon}
        nonScalingStroke
        size={15}
      />
      <span className={triggerLabel}>検索</span>
      <kbd aria-hidden="true" className={shortcut}>
        {label}
      </kbd>
    </Button>
  );
};
