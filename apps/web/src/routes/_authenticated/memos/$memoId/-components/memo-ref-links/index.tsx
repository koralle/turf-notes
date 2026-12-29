import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Link2 } from "lucide-react";
import { css } from "styled-system/css";

import { memoOriginState } from "../../../../../../features/memo/memo-back";

const section = css({ mt: { base: "3xl", md: "4xl" } });

const sectionLabel = css({
  alignItems: "center",
  color: "textSecondary",
  display: "flex",
  fontSize: "meta",
  fontWeight: "bold",
  gap: "sm",
  letterSpacing: "0.02em",
  mb: "md",
});

const refIcon = css({ flexShrink: 0 });

const refLink = css({
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "focusRing",
    outlineOffset: "-2px",
  },
  alignItems: "center",
  borderBottomColor: "borderSubtle",
  borderBottomStyle: "solid",
  borderBottomWidth: { base: "1px", md: "0" },
  color: "accentText",
  display: "flex",
  fontSize: "ui",
  gap: "sm",
  py: { base: "lg", md: "xs" },
});

const DirectionIcon = ({ direction }: { direction: "out" | "in" }) => {
  if (direction === "in") {
    return <ArrowLeft aria-hidden="true" className={refIcon} size={13} />;
  }

  return <ArrowRight aria-hidden="true" className={refIcon} size={13} />;
};

export const MemoRefLinks = ({
  direction,
  fromMemoId,
  links,
  title,
}: {
  direction: "out" | "in";
  fromMemoId: string;
  links: readonly { heading: string; id: string }[];
  title: string;
}) => {
  if (links.length === 0) {
    return null;
  }

  return (
    <div className={section}>
      <div className={sectionLabel}>
        <Link2 aria-hidden="true" size={12} />
        {title}
      </div>
      {links.map((link) => (
        <Link
          className={refLink}
          key={link.id}
          params={{ memoId: link.id }}
          state={memoOriginState({ kind: "memo", memoId: fromMemoId })}
          to="/memos/$memoId"
        >
          <DirectionIcon direction={direction} />
          {link.heading}
        </Link>
      ))}
    </div>
  );
};
