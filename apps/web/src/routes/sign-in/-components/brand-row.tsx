import { css } from "styled-system/css";

export const BrandRow = () => (
  <div
    className={css({
      alignItems: "center",
      display: "flex",
      gap: "9px",
      mb: { base: "22px", md: "10px" },
    })}
  >
    {/* ロゴの頭文字。読み上げると「T Turf Notes」になるので飾り扱いにする。 */}
    <span
      aria-hidden="true"
      className={css({
        alignItems: "center",
        bg: "accent",
        borderRadius: "8px",
        boxShadow: "0 1px 3px rgb(28 27 23 / 0.18)",
        color: "#fff",
        display: "flex",
        fontSize: "13px",
        fontWeight: 700,
        h: "28px",
        justifyContent: "center",
        w: "28px",
      })}
    >
      T
    </span>
    <span className={css({ fontSize: "15px", fontWeight: 600 })}>
      Turf Notes
    </span>
  </div>
);
