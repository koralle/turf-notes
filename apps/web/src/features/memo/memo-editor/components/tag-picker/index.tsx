import { useQuery } from "@tanstack/react-query";
import { TagPickerCore } from "@turf-notes/ui-react";
import type { TagPickerProps } from "@turf-notes/ui-react";

import { tagsQuery } from "../../../../../rpc/queries";

/**
 * 一覧を取りに行く器。編集画面の初期表示では読まず、開いたときに初めて取りに行く。
 * 中核（`TagPickerCore`）は props だけで描けるので UI パッケージ側に置く。
 */
export const TagPicker = (props: TagPickerProps) => {
  const tags = useQuery(tagsQuery);

  return <TagPickerCore allTags={tags.data ?? []} {...props} />;
};
