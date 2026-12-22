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
          alignItems: "center",
          color: "fgFaint",
          cursor: "pointer",
          display: "inline-flex",
          fontSize: "0.625rem",
          justifyContent: "center",
          minH: "24px",
          minW: "24px",
          ml: "1px",
          // 触る端末では外すボタンを 44x44 にする。
          _pointerCoarse: { minH: "44px", minW: "44px" },
        })}
        onPress={onRemove}
      >
        <X aria-hidden="true" size={12} />
      </Button>
    )}
  </span>
);
