import { useQuery } from "@tanstack/react-query";
import { ReferenceSectionCore } from "@turf-notes/ui-react";
import type { ReferenceSectionCoreProps } from "@turf-notes/ui-react";
import { useState } from "react";

import { useDebouncedValue } from "../../../../../hooks/use-debounced-value";
import { memoRefSearchQuery } from "../../../../../rpc/queries";

type ReferenceSectionProps = Omit<
  ReferenceSectionCoreProps,
  "candidates" | "onQueryChange" | "query"
>;

/**
 * 参照の候補を取りに行く器。入力は debounce してから投げる。
 * 殻（`ReferenceSectionCore`）は props だけで描けるので UI パッケージ側に置く。
 */
export const ReferenceSection = (props: ReferenceSectionProps) => {
  const [refQuery, setRefQuery] = useState("");
  const refSearch = useDebouncedValue(refQuery);
  const candidates = useQuery(memoRefSearchQuery(refSearch.trim()));

  return (
    <ReferenceSectionCore
      {...props}
      candidates={candidates.data?.items ?? []}
      onQueryChange={setRefQuery}
      query={refQuery}
    />
  );
};
