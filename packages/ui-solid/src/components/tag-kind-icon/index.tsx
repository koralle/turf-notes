import { ChessKnight, Hash, User } from "@lucide/solid";
import type { LucideIcon } from "@lucide/solid";
import type { TagKind } from "@turf-notes/domain";
import { css } from "styled-system/css";

import { kindLabels, tagColorOf } from "../../lib/tag-kind";

const iconByKind: Record<TagKind, LucideIcon> = {
  horse: ChessKnight,
  person: User,
  theme: Hash,
};

const iconStyle = css({ flexShrink: 0 });

/** タグの種類（馬・人・主題）をアイコンと色で示す。 */
export const TagKindIcon = (props: { kind: TagKind }) => {
  const Icon = iconByKind[props.kind];

  return (
    <>
      <Icon
        aria-hidden="true"
        class={`${iconStyle} ${tagColorOf[props.kind]}`}
        size={14}
      />
      <span class="visually-hidden">{`${kindLabels[props.kind]} `}</span>
    </>
  );
};
