import { ErrorBoundary, Suspense } from "@suspensive/react";
import {
  useQueryClient,
  useSuspenseInfiniteQuery,
} from "@tanstack/react-query";
import { ReferenceCandidateList, ReferenceSectionCore } from "@turf-notes/ui";
import type {
  ReferenceCandidateListProps,
  ReferenceSectionCoreProps,
} from "@turf-notes/ui";
import type { ReactNode } from "react";
import { memo, useDeferredValue, useState } from "react";

import { useDebouncedValue } from "../../../../../hooks/use-debounced-value";
import { memoSearchListQuery } from "../../../../../rpc/queries";

type ReferenceSectionProps = Omit<
  ReferenceSectionCoreProps,
  "candidateList" | "onQueryChange" | "query"
> &
  Pick<ReferenceCandidateListProps, "memoId" | "onAdd">;

/** 参照の候補の取得の待ちと失敗を受ける境界。 */
const CandidatesBoundary = ({
  children,
  resetKey,
}: {
  children: ReactNode;
  resetKey: string;
}) => {
  const queryClient = useQueryClient();

  return (
    <ErrorBoundary
      fallback={null}
      onReset={() => {
        void queryClient.resetQueries({
          predicate: (query) => query.state.status === "error",
        });
      }}
      resetKeys={[resetKey]}
    >
      <Suspense fallback={null}>{children}</Suspense>
    </ErrorBoundary>
  );
};

const ReferenceCandidates = ({
  links,
  memoId,
  onAdd,
  onQueryChange,
  search,
}: Pick<
  ReferenceCandidateListProps,
  "links" | "memoId" | "onAdd" | "onQueryChange"
> & {
  search: string;
}) => {
  // 新しい検索語の取得中は、前の候補を出したままにする（TanStack の Suspense の案内どおり）。
  const deferredSearch = useDeferredValue(search);
  const list = useSuspenseInfiniteQuery(memoSearchListQuery(deferredSearch));
  const candidates = list.data.pages.flatMap((page) => page.items);

  return (
    <ReferenceCandidateList
      candidates={candidates}
      links={links}
      memoId={memoId}
      onAdd={onAdd}
      onQueryChange={onQueryChange}
    />
  );
};

/**
 * 参照の候補を取りに行く器。入力は debounce してから投げる。
 * 殻（`ReferenceSectionCore`）は props だけで描けるので UI パッケージ側に置く。
 */
const ReferenceSectionBase = ({
  errors,
  inputId,
  links,
  memoId,
  onAdd,
  onRemove,
}: ReferenceSectionProps) => {
  const [refQuery, setRefQuery] = useState("");
  const refSearch = useDebouncedValue(refQuery).trim();

  return (
    <ReferenceSectionCore
      candidateList={
        refSearch === "" ? null : (
          <CandidatesBoundary resetKey={refSearch}>
            <ReferenceCandidates
              links={links}
              memoId={memoId}
              onAdd={onAdd}
              onQueryChange={setRefQuery}
              search={refSearch}
            />
          </CandidatesBoundary>
        )
      }
      errors={errors}
      inputId={inputId}
      links={links}
      onQueryChange={setRefQuery}
      onRemove={onRemove}
      query={refQuery}
    />
  );
};

export const ReferenceSection = memo(ReferenceSectionBase);

ReferenceSection.displayName = "ReferenceSection";
