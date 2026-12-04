import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { css } from "styled-system/css";

import { tagDotOf } from "../../../lib/tag-kind";
import { tagChipClass, tagDotClass } from "./styles";

export const TagChip = ({
  tag,
  onRemove,
}: {
  tag: Pick<TagSummary, "kind" | "name">;
  onRemove?: () => void;
}) => (
  <span className={tagChipClass}>
    <span className={`${tagDotClass} ${tagDotOf[tag.kind]}`} />
    {tag.name}
    {onRemove === undefined ? null : (
      <button
        aria-label={`${tag.name} を外す`}
        className={css({
          color: "faint",
          cursor: "pointer",
          fontSize: "10px",
          ml: "1px",
        })}
        onClick={onRemove}
        type="button"
      >
        ×
      </button>
    )}
  </span>
);
