import type { TagSummary } from "@turf-notes/api-contract/schemas";
import { X } from "lucide-react";
import { startTransition } from "react";
import type { TransitionFunction } from "react";
import { Button } from "react-aria-components";
import { css } from "styled-system/css";

import { TagKindIcon } from "../tag-kind-icon";
import { tagChipClassOf } from "./styles";

export const TagChip = ({
  tag,
  onRemove,
}: {
  tag: Pick<TagSummary, "kind" | "name">;
  onRemove?: TransitionFunction;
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
          fontSize: "meta",
          justifyContent: "center",
          minH: "controlXs",
          minW: "controlXs",
          ml: "1px",
        })}
        onPress={() => {
          startTransition(onRemove);
        }}
      >
        <X aria-hidden="true" size={12} />
      </Button>
    )}
  </span>
);
