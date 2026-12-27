import { createFileRoute } from "@tanstack/react-router";
import type { TagWithCount } from "@turf-notes/api-contract/schemas";
import { tagIdOf } from "@turf-notes/domain";

import { QueryBoundary } from "../../../../components/query-boundary";
import { ReadError } from "../../../../components/query-fallbacks";
import { tagMemosQuery, tagsQuery } from "../../../../rpc/queries";
import { MissingTag } from "./-components/missing-tag";
import { TagBody } from "./-components/tag-body";

export const Route = createFileRoute("/_authenticated/tags/$tagId/")({
  loader: async ({ context, params }) => {
    const id = tagIdOf(params.tagId);

    if (id === null) {
      return { tagName: null };
    }

    await context.queryClient.infiniteQuery(tagMemosQuery(id));

    // タグ名は親（`/_authenticated`）の loader が温めている一覧から引く。
    const tags = context.queryClient.getQueryData<TagWithCount[]>(
      tagsQuery.queryKey
    );

    return { tagName: tags?.find((tag) => tag.id === id)?.name ?? null };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.tagName ?? "タグ"} · Turf Notes` }],
  }),
  errorComponent: ReadError,
  component: TagPage,
});

function TagPage() {
  const id = tagIdOf(Route.useParams().tagId);

  if (id === null) {
    return <MissingTag />;
  }

  return (
    <QueryBoundary>
      <TagBody id={id} />
    </QueryBoundary>
  );
}
