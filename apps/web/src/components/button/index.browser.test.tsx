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
