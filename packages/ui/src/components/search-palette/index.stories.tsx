import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { memoId } from "@turf-notes/domain";
import { startTransition, useState } from "react";
import { expect, fn, screen } from "storybook/test";

import { SearchPaletteCore } from ".";
import type { SearchPaletteCoreProps } from ".";
import preview from "../../../.storybook/preview";
import { Button } from "../button";

const memo = (id: string, heading: string, excerpt: string): MemoSummary => ({
  createdAt: Date.parse("2026-11-02T18:24:00+09:00"),
  excerpt,
  heading,
  id: memoId(id),
  linkCount: 0,
  race: null,
  tags: [],
  title: null,
});

const candidates = [
  memo(
    "01a175cd-b61e-7992-8d03-54303f56c654",
    "ソダシは道中で力みが出た",
    "道中で力みが出て、折り合いを欠いた。"
  ),
  memo(
    "01a175cd-b66d-7d8c-ab56-99e9e46cfefc",
    "三連複の1点あたりの金額が多すぎる",
    "三連複の1点あたりの金額が多すぎる。"
  ),
];

const renderCandidate = (item: MemoSummary) => (
  <div>
    <div>{item.heading}</div>
    <div>{item.excerpt}</div>
  </div>
);

const meta = preview.type<{ args: SearchPaletteCoreProps }>().meta({
  args: {
    candidates,
    isOpen: false,
    onOpenChange: fn<(isOpen: boolean) => void>(),
    onQueryChange: fn<(value: string) => void>(),
    onRetry: fn<() => void>(),
    onSelect: fn<(id: MemoSummary["id"]) => void>(),
    query: "ソダシ",
    renderCandidate,
    status: "ready",
  },
  render: (args) => <Opener {...args} />,
});

/** 開閉と検索語は親が持つので、story ではボタンで開く器を置く。 */
const Opener = (props: SearchPaletteCoreProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(props.query);

  return (
    <>
      <Button
        onPress={() => {
          startTransition(() => {
            setIsOpen(true);
          });
        }}
      >
        検索を開く
      </Button>
      <SearchPaletteCore
        {...props}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onQueryChange={setQuery}
        query={query}
      />
    </>
  );
};

/** 候補が出ている状態。押すと選んだ id が親へ渡る。 */
export const Default = meta.story({
  args: {},
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "検索を開く" }));

    const input = await screen.findByLabelText("メモを検索");

    await expect(input).toHaveFocus();
    await expect(input).toHaveValue("ソダシ");

    await userEvent.click(
      screen.getByRole("option", { name: /ソダシは道中で力みが出た/u })
    );

    await expect(args.onSelect).toHaveBeenCalledOnce();
  },
});

/** 候補が無い状態。 */
export const NoResults = meta.story({
  args: {
    candidates: [],
    query: "ドウデュース",
    status: "empty",
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "検索を開く" }));

    await expect(
      await screen.findByText(
        "「ドウデュース」に一致するメモはありませんでした。"
      )
    ).toBeInTheDocument();
  },
});

export default meta;
