import { BrandMark } from "@turf-notes/ui";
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
    <BrandMark size={28} />
    <span className={css({ fontSize: "prose", fontWeight: "bold" })}>
      Turf Notes
    </span>
  </div>
);
