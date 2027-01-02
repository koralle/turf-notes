import type { AllowedLinkUrl } from "./allowed-url";
import { isAllowedLinkUrl } from "./allowed-url";

const HAS_SCHEME = /^[a-z][a-z\d+.-]*:/iu;

/** 入力値をリンク用の URL に整える。http / https / mailto 以外は null。 */
export const normalizeLinkUrl = (input: string): AllowedLinkUrl | null => {
  const trimmed = input.trim();

  if (trimmed === "") {
    return null;
  }

  const url = HAS_SCHEME.test(trimmed) ? trimmed : `https://${trimmed}`;

  return isAllowedLinkUrl(url) ? url : null;
};
