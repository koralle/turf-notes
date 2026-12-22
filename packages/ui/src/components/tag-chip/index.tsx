import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { X } from "lucide-react";
import { Button } from "react-aria-components";
import { css } from "styled-system/css";

import { TagKindIcon } from "../tag-kind-icon";
import { tagChipClassOf } from "./styles";

export const TagChip = ({
  tag,
  onRemove,
}: {
  tag: Pick<TagSummary, "kind" | "name">;
  onRemove?: () => void;
}) => (
  <span className={tagChipClassOf[tag.kind]}>
    {/* 種類は色だけでは伝わらない（1.4.1）ので、アイコンと読み上げ用の名前を添える。 */}
    <TagKindIcon kind={tag.kind} />
    {tag.name}
    {onRemove === undefined ? null : (
      <Button
        aria-label={`${tag.name} を外す`}
        className={css({
          alignItems: "center",
          color: "textTertiary",
          cursor: "pointer",
          display: "inline-flex",
          fontSize: "0.625rem",
          justifyContent: "center",
          minH: "24px",
          minW: "24px",
          ml: "1px",
        })}
        onPress={onRemove}
      >
        <X aria-hidden="true" size={12} />
      </Button>
    )}
  </span>
);
