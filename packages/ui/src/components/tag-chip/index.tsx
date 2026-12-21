import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { X } from "lucide-react";
import { Button } from "react-aria-components";
import { css } from "styled-system/css";

import { tagDotOf } from "../../lib/tag-kind";
import { tagChipClassOf, tagDotClass } from "./styles";

export const TagChip = ({
  tag,
  onRemove,
}: {
  tag: Pick<TagSummary, "kind" | "name">;
  onRemove?: () => void;
}) => (
  <span className={tagChipClassOf[tag.kind]}>
    <span className={`${tagDotClass} ${tagDotOf[tag.kind]}`} />
    {tag.name}
    {onRemove === undefined ? null : (
      <Button
        aria-label={`${tag.name} を外す`}
        className={css({
          color: "fgFaint",
          cursor: "pointer",
          fontSize: "10px",
          ml: "1px",
        })}
        onPress={onRemove}
      >
        <X aria-hidden="true" size={12} />
      </Button>
    )}
  </span>
);
