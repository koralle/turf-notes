import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Home, Tag } from "lucide-react";
import { startTransition } from "react";
import type { TransitionFunction } from "react";
import { css } from "styled-system/css";

import { tagsQuery } from "../../rpc/queries";
import { CountBadge } from "./count-badge";
import { navList } from "./nav-list";

const navItem = css({
  alignItems: "center",
  borderRadius: "8px",
  color: "textSecondary",
  display: "flex",
  fontSize: "ui",
  gap: "md",
  minH: "36px",
  position: "relative",
  px: "md",
  py: "md",
  textDecoration: "none",
  transitionDuration: "fast",
  transitionProperty: "background-color, color, transform",
  transitionTimingFunction: "standard",
  // 押下の手応え。ボタンと同じ 0.97（`buttonClass` の `[data-pressed]` と同値）。
  _active: { transform: "scale(0.97)" },
  "& svg": { flexShrink: 0 },
  // hover の規則は currentPage より後ろに出力されるので、現在地の色はここで戻す。
  _hover: {
    bg: "bgHover",
    color: "textPrimary",
    "&[aria-current=page]": { color: "accentText" },
  },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  // 現在地の面は navList の ::before が持つ。
  _currentPage: { color: "accentText", fontWeight: "bold" },
  _pointerCoarse: { minH: "44px" },
});

/** ホームとタグ一覧。タグには全体の件数だけを添える。 */
export const MainNav = ({
  onNavigate,
}: {
  onNavigate?: TransitionFunction | undefined;
} = {}) => {
  // `/_authenticated` の beforeLoad が温めている。ここは読むだけ。
  const tags = useQuery(tagsQuery);
  const tagCount = tags.data?.length ?? 0;

  const handleNavigate =
    onNavigate === undefined
      ? undefined
      : () => {
          startTransition(onNavigate);
        };

  return (
    <nav aria-label="メイン">
      <ul className={navList({ currentAnchor: "main" })}>
        <li>
          <Link
            activeOptions={{ exact: true }}
            className={navItem}
            onClick={handleNavigate}
            to="/"
          >
            <Home aria-hidden="true" nonScalingStroke size={15} />
            ホーム
          </Link>
        </li>
        <li>
          <Link
            activeOptions={{ exact: true }}
            className={navItem}
            onClick={handleNavigate}
            to="/tags"
          >
            <Tag aria-hidden="true" nonScalingStroke size={15} />
            タグ
            {tagCount > 0 ? (
              <CountBadge count={tagCount} srLabel={`${tagCount}件`} />
            ) : null}
          </Link>
        </li>
      </ul>
    </nav>
  );
};
