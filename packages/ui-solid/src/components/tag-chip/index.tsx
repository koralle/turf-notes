import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { css } from "styled-system/css";

import { tagDotOf } from "../../lib/tag-kind";
import { tagChipClass, tagDotClass } from "./styles";

export const TagChip = (props: {
  tag: Pick<TagSummary, "kind" | "name">;
  onRemove?: () => void;
}) => (
  <span class={tagChipClass}>
    <span class={`${tagDotClass} ${tagDotOf[props.tag.kind]}`} />
    {props.tag.name}
    {props.onRemove === undefined ? null : (
      <button
        aria-label={`${props.tag.name} を外す`}
        class={css({
          color: "faint",
          cursor: "pointer",
          fontSize: "10px",
          ml: "1px",
        })}
        onClick={props.onRemove}
        type="button"
      >
        ×
      </button>
    )}
  </span>
);
