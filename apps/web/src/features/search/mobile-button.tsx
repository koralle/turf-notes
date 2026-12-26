import { Button } from "@turf-notes/ui";
import { Search } from "lucide-react";
import { startTransition } from "react";
import { css } from "styled-system/css";

import { SearchLauncher } from "./launcher";

const headerSearchButton = css({
  borderRadius: "8px",
  color: "textSecondary",
  flexShrink: 0,
  h: "44px",
  p: 0,
  w: "44px",
});

/** モバイルのサブ画面ヘッダーに置く検索の入口。 */
export const MobileSearchButton = () => (
  <SearchLauncher
    hotkey={false}
    renderTrigger={(open) => (
      <Button
        aria-label="検索"
        className={headerSearchButton}
        onPress={() => {
          startTransition(() => {
            open();
          });
        }}
        variant="ghost"
      >
        <Search aria-hidden="true" nonScalingStroke size={19} />
      </Button>
    )}
  />
);
