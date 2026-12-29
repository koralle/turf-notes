import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { Button, buttonClass } from "@turf-notes/ui";
import {
  CircleAlert,
  LoaderCircle,
  NotebookText,
  Plus,
  RotateCw,
  Search,
  SearchX,
  X,
} from "lucide-react";
import type { ReactNode, TransitionFunction } from "react";
import { startTransition } from "react";
import {
  ListBox,
  ListBoxItem,
  ListLayout,
  Virtualizer,
} from "react-aria-components";
import type { ListLayoutOptions } from "react-aria-components";
import { css } from "styled-system/css";

import { memoSearchListQuery } from "../../../rpc/queries";
import { useMemoPathOriginState } from "../../memo/memo-back";
import { MemoRowCard } from "../../memo/memo-row";
import { StateMessage } from "./state-message";

const stateIconDanger = css({ color: "dangerText" });

const stateSpinner = css({
  animationDuration: "1s",
  animationIterationCount: "infinite",
  animationName: "spin",
  animationTimingFunction: "linear",
});

// 余白はスクロール容器の外側に置く。中に置くとスクロールで上端・下端に
// カードが接してしまうため、常に検索欄とモーダル端から離す。
const results = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  // 上下の余白はスクロール容器の外に置く。左右の余白は行が持つので、
  // スクロールバーはモーダルの右端に出る（コンテンツの上に重ならない）。
  py: "xl",
});

const scroll = css({
  display: "block",
  flex: 1,
  minHeight: 0,
  overflowAnchor: "none",
  overflowY: "auto",
  overscrollBehavior: "contain",
});

const stateScroll = css({
  display: "flex",
  flex: 1,
  flexDirection: "column",
  minHeight: 0,
  overflowAnchor: "none",
  overflowY: "auto",
  overscrollBehavior: "contain",
});

// 一覧の行をそのまま入れる器。選択状態は中身のカードを一覧のホバーと同じ面へ寄せる。
const option = css({
  bg: "transparent",
  border: "none",
  borderRadius: "14px",
  cursor: "pointer",
  display: "block",
  mx: "xl",
  p: 0,
  textAlign: "left",
  "&[data-focused] > *": {
    bg: "bgHover",
    borderColor: "accentBorder",
    boxShadow: "lift",
  },
  "@media (forced-colors: active)": {
    "&[data-focused]": {
      outlineColor: "[CanvasText]",
      outlineStyle: "solid",
      outlineWidth: "2px",
    },
  },
});

const listLayoutOptions: ListLayoutOptions = {
  estimatedRowSize: 132,
  gap: 12,
};

const StateLayout = ({
  busy = false,
  children,
}: {
  busy?: boolean;
  children: ReactNode;
}) => (
  <div aria-busy={busy ? true : undefined} className={results}>
    <div className={stateScroll}>{children}</div>
  </div>
);

export const SearchIdle = ({
  hintId,
  onClose,
}: {
  hintId: string;
  onClose: TransitionFunction;
}) => {
  const newMemoState = useMemoPathOriginState();

  return (
    <StateLayout>
      <StateMessage
        action={
          <Link
            className={buttonClass({ size: "sm", variant: "outline" })}
            onClick={() => {
              startTransition(onClose);
            }}
            state={newMemoState}
            to="/memos/new"
          >
            <Plus aria-hidden="true" size={14} />
            新規メモ
          </Link>
        }
        glyph={<Search size={28} />}
        textId={hintId}
      >
        タイトル・本文・タグからメモを検索できます。
      </StateMessage>
    </StateLayout>
  );
};

export const SearchLoading = ({ onClear }: { onClear: () => void }) => (
  <StateLayout busy>
    <StateMessage
      action={
        <Button onPress={onClear} size="sm" variant="outline">
          <X aria-hidden="true" size={14} />
          検索をやめる
        </Button>
      }
      glyph={<LoaderCircle className={stateSpinner} size={28} />}
    >
      検索中…
    </StateMessage>
  </StateLayout>
);

export const SearchFailed = ({ onRetry }: { onRetry: TransitionFunction }) => (
  <StateLayout>
    <StateMessage
      action={
        <Button
          onPress={() => {
            startTransition(onRetry);
          }}
          size="sm"
          variant="primary"
        >
          <RotateCw aria-hidden="true" size={14} />
          再試行
        </Button>
      }
      glyph={<CircleAlert size={28} />}
      iconClassName={stateIconDanger}
      title="検索に失敗しました。"
    >
      通信状況を確認して、もう一度お試しください。
    </StateMessage>
  </StateLayout>
);

const SearchEmpty = ({
  onClose,
  query,
}: {
  onClose: TransitionFunction;
  query: string;
}) => (
  <StateLayout>
    <StateMessage
      action={
        <Link
          className={buttonClass({ size: "sm", variant: "outline" })}
          onClick={() => {
            startTransition(onClose);
          }}
          to="/"
        >
          <NotebookText aria-hidden="true" size={14} />
          すべてのメモを見る
        </Link>
      }
      glyph={<SearchX size={28} />}
      title={`「${query}」に一致するメモはありませんでした。`}
    >
      検索語を変えるか、別のキーワードで試してください。
    </StateMessage>
  </StateLayout>
);

/** 検索語に一致する候補。取得の待ちと失敗は親の境界が受ける。 */
export const SearchResults = ({
  isPending,
  listboxId,
  onClose,
  onSelect,
  search,
}: {
  isPending: boolean;
  listboxId: string;
  onClose: TransitionFunction;
  onSelect: (id: MemoSummary["id"]) => ReturnType<TransitionFunction>;
  search: string;
}) => {
  const list = useSuspenseInfiniteQuery(memoSearchListQuery(search));
  const items = list.data.pages.flatMap((page) => page.items);

  if (items.length === 0) {
    return <SearchEmpty onClose={onClose} query={search} />;
  }

  return (
    <div aria-busy={isPending ? true : undefined} className={results}>
      <Virtualizer
        layout={ListLayout}
        layoutOptions={listLayoutOptions}
        shouldObserveItemSize
      >
        <ListBox
          aria-label="検索結果"
          className={scroll}
          id={listboxId}
          items={items}
          onAction={(key) => {
            if (isPending) {
              return;
            }

            const memo = items.find((item) => item.id === key);

            /* v8 ignore next -- @preserve ListBox の key は items の id のみ */
            if (memo === undefined) {
              return;
            }

            startTransition(async () => {
              await onSelect(memo.id);
            });
          }}
        >
          {(memo) => (
            <ListBoxItem
              className={option}
              id={memo.id}
              textValue={memo.heading}
            >
              <MemoRowCard memo={memo} />
            </ListBoxItem>
          )}
        </ListBox>
      </Virtualizer>
    </div>
  );
};
