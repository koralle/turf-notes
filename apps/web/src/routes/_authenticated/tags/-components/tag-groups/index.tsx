import { useSuspenseQuery } from "@tanstack/react-query";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import { tagKinds } from "@turf-notes/domain";
import { EmptyState } from "@turf-notes/ui";
import { Tag } from "lucide-react";
import { useState } from "react";

import { TagDialogs } from "../../../../../features/tag";
import { tagsQuery } from "../../../../../rpc/queries";
import { TagGroup } from "../tag-group";

export const TagGroups = () => {
  // `/_authenticated` の loader が温めている。ここは読むだけ。
  const tags = useSuspenseQuery(tagsQuery);

  const all = tags.data;

  const [target, setTarget] = useState<{
    action: "delete" | "edit";
    tag: TagWithCount;
  } | null>(null);

  const closeTarget = () => {
    setTarget(null);
  };

  return (
    <>
      {all.length === 0 ? (
        <EmptyState icon={<Tag size={28} />}>
          タグはまだありません。メモを作るときにタグを付けられます。
        </EmptyState>
      ) : (
        tagKinds.map((kind) => {
          const groupTags = all.filter((tag) => tag.kind === kind);

          if (groupTags.length === 0) {
            return null;
          }

          return (
            <TagGroup
              key={kind}
              kind={kind}
              onAction={(action, tag) => {
                setTarget({ action, tag });
              }}
              tags={groupTags}
            />
          );
        })
      )}
      {target === null ? null : (
        <TagDialogs
          deleteOpen={target.action === "delete"}
          editOpen={target.action === "edit"}
          onDeleteOpenChange={(open) => {
            /* v8 ignore else -- @preserve 閉じるときだけ呼ばれ、開くのはメニューが持つ */
            if (!open) {
              closeTarget();
            }
          }}
          onEditOpenChange={(open) => {
            /* v8 ignore else -- @preserve 閉じるときだけ呼ばれ、開くのはメニューが持つ */
            if (!open) {
              closeTarget();
            }
          }}
          tag={target.tag}
        />
      )}
    </>
  );
};
