import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Settings, User } from "lucide-react";
import { css } from "styled-system/css";
import { visuallyHidden } from "styled-system/patterns";

import { meQuery } from "../../rpc/queries";

const accountDivider = css({
  borderTopColor: "borderSubtle",
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  mt: "lg",
  pt: "lg",
});

// 左下のユーザー行は、他のアプリと同じく押すと自分の設定へ行く行にする。
// 設定の導線はここ 1 か所だけ（歯車はモバイルのタブと同じアイコン）。
const account = css({
  alignItems: "center",
  borderRadius: "8px",
  color: "textPrimary",
  display: "flex",
  gap: "md",
  px: "md",
  py: "sm",
  textDecoration: "none",
  transitionDuration: "fast",
  transitionProperty: "background-color, transform",
  transitionTimingFunction: "standard",
  // 押下の手応えは他の行と同じ 0.97。
  _active: { transform: "scale(0.97)" },
  _currentPage: { bg: "accentSubtle" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "2px",
  },
  // hover の規則は currentPage より後ろに出るので、現在地では同じ面のまま一段深くする。
  _hover: {
    bg: "bgHover",
    "&[aria-current=page]": { bg: "accentSubtleHover" },
  },
  _pointerCoarse: { minH: "44px" },
});

const avatar = css({
  alignItems: "center",
  bg: "accentSubtle",
  borderRadius: "999px",
  color: "accentText",
  display: "flex",
  flexShrink: 0,
  h: "32px",
  justifyContent: "center",
  w: "32px",
});

const accountText = css({ minWidth: 0 });

const accountName = css({
  color: "textPrimary",
  fontSize: "0.84375rem",
  fontWeight: 600,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const accountMail = css({
  color: "textTertiary",
  fontSize: "0.78125rem",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const accountGear = css({
  color: "textTertiary",
  flexShrink: 0,
  ms: "auto",
  "a[aria-current=page] &": { color: "accentText" },
});

// 行き先を読み上げに渡す。読み上げ名は見えている文字（名前・メール）を
// 含む必要があるので（label-content-name-mismatch）、aria-label では置き換えない。
const accountHint = visuallyHidden();

/**
 * 足元のユーザー行。押すと自分の設定へ行く。
 *
 * `_app` の beforeLoad が meQuery を待ち、失敗すればアプリごとエラー画面になる
 * （`routes/_app/route.tsx`）。この行が描かれるときユーザーは必ずいるので、
 * `undefined` はその約束を外したときだけ。行ごと出さない。
 */
export const AccountRow = () => {
  const user = useQuery(meQuery).data;

  if (user === undefined) {
    return null;
  }

  return (
    <div className={accountDivider}>
      <Link className={account} to="/settings">
        <span aria-hidden="true" className={avatar}>
          <User nonScalingStroke size={16} />
        </span>
        <div className={accountText}>
          <div className={accountName} title={user.name}>
            {user.name}
          </div>
          {/* 幅が足りないときは省略するので、見え切らない文字列は title で補う。 */}
          <div className={accountMail} title={user.email}>
            {user.email}
          </div>
        </div>
        <span className={accountHint}>設定</span>
        <Settings
          aria-hidden="true"
          className={accountGear}
          nonScalingStroke
          size={17}
        />
      </Link>
    </div>
  );
};
