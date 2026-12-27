import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import type { TagKind } from "@turf-notes/domain";
import { kindLabels } from "@turf-notes/ui";
import { css } from "styled-system/css";

import { TagRow } from "../tag-row";

const group = css({ mt: "xl" });

const groupLabel = css({
  color: "textSecondary",
  fontSize: "meta",
  fontWeight: "bold",
  mb: "md",
  pl: "hair",
});

const groupCard = css({
  bg: "bgSurface",
  borderColor: "borderSubtle",
  borderRadius: "14px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "card",
  overflow: "hidden",
});

export const TagGroup = ({
  kind,
  onAction,
  tags,
}: {
  kind: TagKind;
  onAction: (action: "delete" | "edit", tag: TagWithCount) => void;
  tags: TagWithCount[];
}) => (
  <section className={group}>
    <h2 className={groupLabel}>{kindLabels[kind]}</h2>
    <div className={groupCard}>
      {tags.map((tag) => (
        <TagRow key={tag.id} onAction={onAction} tag={tag} />
      ))}
    </div>
  </section>
);
