import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";

import { Button } from ".";

test("action は押したときに一度だけ呼ばれ、終わるまで pending になる", async () => {
  const gate = Promise.withResolvers<undefined>();
  let calls = 0;

  await render(
    <Button
      action={async () => {
        calls += 1;
        await gate.promise;
      }}
      variant="primary"
    >
      保存
    </Button>
  );

  const button = page.getByRole("button", { name: "保存" });
  await userEvent.click(button);

  expect(calls).toBe(1);
  await expect.element(button).toHaveAttribute("data-pending", "true");

  gate.resolve(undefined);
  await expect.element(button).not.toHaveAttribute("data-pending");
});

test("children に関数を渡すと、トランジション中だけ表示を差し替えられる", async () => {
  const gate = Promise.withResolvers<undefined>();

  await render(
    <Button
      action={async () => {
        await gate.promise;
      }}
      variant="primary"
    >
      {({ isPending }) => (isPending ? "保存しています" : "保存")}
    </Button>
  );

  await userEvent.click(page.getByRole("button", { name: "保存" }));
  await expect
    .element(page.getByRole("button", { name: "保存しています" }))
    .toBeInTheDocument();

  gate.resolve(undefined);
  await expect
    .element(page.getByRole("button", { name: "保存" }))
    .toBeInTheDocument();
});

test("ラベルの差し替えで幅が変わるとき、アニメーションで繋ぐ", async () => {
  const gate = Promise.withResolvers<undefined>();

  await render(
    <Button
      action={async () => {
        await gate.promise;
      }}
      variant="primary"
    >
      {({ isPending }) => (isPending ? "保存しています" : "保存")}
    </Button>
  );

  const element = page.getByRole("button", { name: "保存" }).element();

  await userEvent.click(element);

  // ラベルの差し替え（"保存" → "保存しています"）で幅が伸びる。CSS の transition では
  // auto のままの幅は繋がらないので、Web Animations が動いていることを見る。
  await expect
    .poll(() => element.getAnimations().length, { timeout: 1000 })
    .toBeGreaterThan(0);
});

test("幅の伸縮を中断したときは、今出ている幅から次を始める", async () => {
  const gate = Promise.withResolvers<undefined>();

  const action = async () => {
    await gate.promise;
  };

  const { rerender } = await render(
    <Button action={action} variant="primary">
      {({ isPending }) => (isPending ? "送信しています" : "送信")}
    </Button>
  );

  const element = page.getByRole("button", { name: "送信" }).element();

  await userEvent.click(element);

  // 時間に頼らず中断する。再生速度を 0 にして 150ms の位置で止める（止めれば幅は
  // その位置に残る。`pause()` だと「動いていない」扱いになり、中断の経路を通らない）。
  await expect
    .poll(() => element.getAnimations().length, { timeout: 1000 })
    .toBeGreaterThan(0);

  const [growing] = element.getAnimations();

  if (growing === undefined) {
    throw new Error("幅のアニメーションが始まっていない");
  }

  growing.playbackRate = 0;
  growing.currentTime = 150;

  const during = element.getBoundingClientRect().width;

  // 伸びきる前に中身を差し替える（行き先の幅は「やめる」の幅になる）。
  await rerender(
    <Button action={action} variant="primary">
      やめる
    </Button>
  );

  // 次に始まるアニメーションの始点が、止めた位置（行き先の幅ではない）になる。
  await expect
    .poll(
      () => {
        const effect = element
          .getAnimations()
          .find(({ playState }) => playState === "running")?.effect;

        const [frame] =
          effect instanceof KeyframeEffect ? effect.getKeyframes() : [];

        // キーフレームの幅は "105.484px" のような文字列で返る。
        return Number(String(frame?.["width"]).replace("px", ""));
      },
      { timeout: 1000 }
    )
    .toBeCloseTo(during, 0);
});
