import type { ReactNode } from "react";
import { css } from "styled-system/css";

import { BrandRow } from "./brand-row";

const page = css({
  alignItems: "center",
  bg: "bgPage",
  display: "flex",
  justifyContent: "center",
  minHeight: "viewportDynamic",
  // シェル外なので、ノッチとホームインジケータの逃げを自分で持つ。
  pb: {
    base: "max(var(--spacing-3xl), env(safe-area-inset-bottom, 0px))",
    md: "max(var(--spacing-2xl), env(safe-area-inset-bottom, 0px))",
  },
  pe: {
    base: "max(var(--spacing-3xl), env(safe-area-inset-right, 0px))",
    md: "max(var(--spacing-2xl), env(safe-area-inset-right, 0px))",
  },
  ps: {
    base: "max(var(--spacing-3xl), env(safe-area-inset-left, 0px))",
    md: "max(var(--spacing-2xl), env(safe-area-inset-left, 0px))",
  },
  pt: {
    base: "max(var(--spacing-3xl), env(safe-area-inset-top, 0px))",
    md: "max(var(--spacing-2xl), env(safe-area-inset-top, 0px))",
  },
});

const card = css({
  bg: { base: "bgPage", md: "bgSurface" },
  borderColor: "borderSubtle",
  // モバイルは面を持たない（bg・枠・影が none）ので、角丸は md 以上でだけ見える。
  borderRadius: "md",
  borderStyle: "solid",
  borderWidth: { base: "0", md: "1px" },
  boxShadow: {
    base: "none",
    md: "md",
  },
  // oxlint-disable-next-line panda-web/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  maxWidth: "400px",
  p: { base: "0", md: "4xl" },
  w: "full",
});

const title = css({
  fontSize: "display",
  m: 0,
  mb: "sm",
  textStyle: "heading",
});

/**
 * `_authenticated` のシェルと違い、サインインはレイアウトの外に出すので `main` が要る
 * （無いと支援技術が本文へ飛べず、Lighthouse の landmark-one-main も落ちる）。
 */
export const SignInCard = ({ children }: { children: ReactNode }) => (
  <main className={page}>
    <div className={card}>
      <BrandRow />

      <h1 className={title}>サインイン</h1>

      {children}
    </div>
  </main>
);
