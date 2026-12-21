import {
  createTag,
  deleteTag,
  listTags,
  updateTag,
} from "../../features/tags/queries";
import type { RouterKit } from "../base";

export const createTagsRouter = ({ impl, requireAuth }: RouterKit) => {
  const { tags } = impl;

  return {
    list: tags.list
      .use(requireAuth)
      .handler(
        async ({ context }) => await listTags(context.db, context.user.id)
      ),

    create: tags.create
      .use(requireAuth)
      .handler(
        async ({ context, input }) =>
          await createTag(context.db, context.user.id, input.name, input.kind)
      ),

    update: tags.update
      .use(requireAuth)
      .handler(async ({ context, errors, input }) => {
        const result = await updateTag(
          context.db,
          context.user.id,
          input.id,
          input.name,
          input.kind
        );

        if (result.kind === "not-found") {
          throw errors["tag-not-found"]();
        }

        if (result.kind === "name-conflict") {
          throw errors["tag-name-conflict"]({
            message: "同じ名前のタグがすでにあります",
          });
        }

        return result.tag;
      }),

    delete: tags.delete
      .use(requireAuth)
      .handler(async ({ context, errors, input }) => {
        const deleted = await deleteTag(context.db, context.user.id, input.id);

        if (!deleted) {
          throw errors["tag-not-found"]();
        }

        return { ok: true };
      }),
  };
};
