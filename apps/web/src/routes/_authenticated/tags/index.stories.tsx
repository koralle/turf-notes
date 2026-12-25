import preview from "../../../../.storybook/preview";
import { mswHandlers } from "../../../mocks/browser";
import { defaultTags, mockImpl, rpcMockHandler } from "../../../mocks/rpc";
import { Route } from "./index";

const meta = preview.meta({
  parameters: {
    tanstack: {
      router: {
        route: Route,
      },
    },
  },
  title: "Routes/TagsPage",
});

/** 種類ごとにグループ化されたタグ一覧。 */
export const Default = meta.story({});

/**
 * 編集・削除が一覧へ反映されるモック。閉じ込めた配列を書き換えるので、
 * 保存後の再取得でも新しい形が返る。
 */
const statefulTags = () =>
  rpcMockHandler({
    tags: {
      delete: mockImpl.tags.delete.handler(({ input }) => {
        current = current.filter((tag) => tag.id !== input.id);

        return { ok: true };
      }),
      list: mockImpl.tags.list.handler(() => current),
      update: mockImpl.tags.update.handler(({ input }) => {
        current = current.map((tag) =>
          tag.id === input.id
            ? { ...tag, kind: input.kind, name: input.name }
            : tag
        );

        return { id: input.id, kind: input.kind, name: input.name };
      }),
    },
  });

let current = [...defaultTags];

/** 「…」→編集で名前を変えると、一覧の表示も変わる。 */
export const EditFlow = meta.story({
  loaders: [mswHandlers(statefulTags())],
});

/** 「…」→削除の確認を経ると、一覧から消える。 */
export const DeleteFlow = meta.story({
  loaders: [mswHandlers(statefulTags())],
});

/** タグが1つも無い初期状態。 */
export const Empty = meta.story({
  loaders: [
    mswHandlers(
      rpcMockHandler({
        tags: { list: mockImpl.tags.list.handler(() => []) },
      })
    ),
  ],
});
