import { Link } from "@tanstack/react-router";
import { Home, Plus, Settings, Tag } from "lucide-react";
import { css } from "styled-system/css";

const tabBar = css({
  alignItems: "stretch",
  bg: "bgSurface",
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  display: { base: "flex", md: "none" },
  _shortTouch: { "&&": { display: "flex" } },
  flex: "0 0 auto",
  minH: "60px",
});

const tabList = css({
  alignItems: "stretch",
  display: "flex",
  flex: 1,
});

const tabListItem = css({
  display: "flex",
  flex: 1,
});

const tabIcon = css({
  alignItems: "center",
  borderRadius: "999px",
  display: "flex",
  justifyContent: "center",
  px: "xl",
  py: "xs",
  "a[aria-current=page] &": { bg: "accentSubtle" },
});

const tab = css({
  alignItems: "center",
  color: "textSecondary",
  display: "flex",
  flex: 1,
  flexDirection: "column",
  fontSize: "0.625rem",
  gap: "xs",
  justifyContent: "center",
  letterSpacing: "0.02em",
  textDecoration: "none",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  _currentPage: { color: "accentText", fontWeight: 600 },
});

export const MobileTabs = () => (
  <nav
    aria-label="メイン"
    className={tabBar}
    style={{
      height: "calc(60px + env(safe-area-inset-bottom))",
      paddingBottom: "env(safe-area-inset-bottom)",
    }}
  >
    <ul className={tabList}>
      <li className={tabListItem}>
        <Link activeOptions={{ exact: true }} className={tab} to="/">
          <span className={tabIcon}>
            <Home aria-hidden="true" size={20} />
          </span>
          ホーム
        </Link>
      </li>
      <li className={tabListItem}>
        <Link activeOptions={{ exact: true }} className={tab} to="/tags">
          <span className={tabIcon}>
            <Tag aria-hidden="true" size={20} />
          </span>
          タグ
        </Link>
      </li>
      <li className={tabListItem}>
        <Link className={tab} to="/memos/new">
          <span className={tabIcon}>
            <Plus aria-hidden="true" size={20} />
          </span>
          新規
        </Link>
      </li>
      <li className={tabListItem}>
        <Link className={tab} to="/settings">
          <span className={tabIcon}>
            <Settings aria-hidden="true" size={20} />
          </span>
          設定
        </Link>
      </li>
    </ul>
  </nav>
);
