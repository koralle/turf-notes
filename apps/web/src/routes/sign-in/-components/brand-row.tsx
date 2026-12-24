import { css } from "styled-system/css";

export const BrandRow = () => (
  <div
    className={css({
      alignItems: "center",
      display: "flex",
      gap: "md",
      mb: { base: "3xl", md: "lg" },
    })}
  >
    {/* ロゴの頭文字。読み上げると「T Turf Notes」になるので飾り扱いにする。 */}
    <span
      aria-hidden="true"
      className={css({
        alignItems: "center",
        bg: "accentSolid",
        borderRadius: "8px",
        boxShadow: "card",
        color: "accentOnSolid",
        display: "flex",
        fontSize: "ui",
        fontWeight: "bold",
        h: "28px",
        justifyContent: "center",
        w: "28px",
      })}
    >
      T
    </span>
    <span className={css({ fontSize: "prose", fontWeight: "bold" })}>
      Turf Notes
    </span>
  </div>
);
