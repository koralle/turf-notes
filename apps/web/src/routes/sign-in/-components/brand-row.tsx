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
        boxShadow: "0 1px 3px rgb(28 27 23 / 0.18)",
        color: "accentOnSolid",
        display: "flex",
        fontSize: "0.8125rem",
        fontWeight: 700,
        h: "28px",
        justifyContent: "center",
        w: "28px",
      })}
    >
      T
    </span>
    <span className={css({ fontSize: "0.9375rem", fontWeight: 600 })}>
      Turf Notes
    </span>
  </div>
);
