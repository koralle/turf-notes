import { useQuery } from "@tanstack/react-query";
import { TagPickerInlineCore } from "@turf-notes/ui";
import type { TagPickerProps } from "@turf-notes/ui";

import { tagsQuery } from "../../../../../rpc/queries";

/**
 * 一覧を取りに行く器。インライン表示のため編集画面を開いた時点で取りに行く
 * （数百件規模で、本文候補の照合にも一覧が要る）。
 */
export const TagPicker = (props: TagPickerProps) => {
  const tags = useQuery(tagsQuery);

  return <TagPickerInlineCore allTags={tags.data ?? []} {...props} />;
};
