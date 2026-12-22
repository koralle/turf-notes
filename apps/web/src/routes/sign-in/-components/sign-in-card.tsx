import type { ReactNode } from "react";
import { css } from "styled-system/css";

import { BrandRow } from "./brand-row";

const page = css({
  alignItems: "center",
  display: "flex",
  justifyContent: "center",
  minHeight: "100svh",
  p: { base: "3xl", md: "2xl" },
});

const card = css({
  bg: { base: "bgPage", md: "bgSurface" },
  borderColor: "borderSubtle",
  borderRadius: { base: "0", md: "20px" },
  borderStyle: "solid",
  borderWidth: { base: "0", md: "1px" },
  boxShadow: {
    base: "none",
    md: "0 12px 32px rgb(28 27 23 / 0.10), 0 2px 8px rgb(28 27 23 / 0.06)",
  },
  maxWidth: "400px",
  p: { base: "0", md: "4xl" },
  w: "100%",
});

const title = css({
  fontSize: "1.3125rem",
  m: 0,
  mb: "sm",
  textStyle: "heading",
});

/**
 * `_app` のシェルと違い、サインインはレイアウトの外に出すので `main` が要る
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
