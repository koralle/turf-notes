import { Link, useNavigate } from "@tanstack/react-router";
import { Tag } from "lucide-react";
import { startTransition } from "react";
import { css } from "styled-system/css";

import { MobileBackButton } from "../../../../../../features/mobile-nav/back-button";
import { MobileHeader } from "../../../../../../features/mobile-nav/mobile-header";
import { MobileSearchButton } from "../../../../../../features/search";

const missing = css({
  fontSize: "ui",
  maxW: { base: "5xl", _sidebar: "none" },
  mx: { base: "auto", _sidebar: "0" },
  p: { base: "xl", md: "4xl" },
  w: "100%",
});

const missingLink = css({
  alignItems: "center",
  color: "accentText",
  display: "inline-flex",
  gap: "xs",
  textDecoration: "underline",
  verticalAlign: "baseline",
});

/** 数字でない id や、存在しないタグは空の一覧ではなく「見つからない」を出す。 */
export const MissingTag = () => {
  const navigate = useNavigate();

  return (
    <>
      <MobileHeader
        leading={
          <MobileBackButton
            onBack={() => {
              startTransition(() => {
                void navigate({ to: "/tags" });
              });
            }}
          />
        }
        trailing={<MobileSearchButton />}
      />
      <div className={missing}>
        タグが見つかりません。{" "}
        <Link className={missingLink} to="/tags">
          <Tag aria-hidden="true" size={13} />
          タグ一覧へ戻る
        </Link>
      </div>
    </>
  );
};
