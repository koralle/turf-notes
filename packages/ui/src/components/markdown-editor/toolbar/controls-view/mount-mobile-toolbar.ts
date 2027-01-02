import type { ReactNode } from "react";
import { createPortal } from "react-dom";

export const mountMobileToolbar = (
  mobile: ReactNode,
  container: HTMLElement | null | undefined
): ReactNode => {
  if (container === undefined) {
    return mobile;
  }

  if (container === null) {
    return null;
  }

  return createPortal(mobile, container);
};
