import type { AllowedLinkUrl } from "./allowed-url";
import { isAllowedLinkUrl } from "./allowed-url";

const HAS_SCHEME = /^[a-z][a-z\d+.-]*:/iu;

const withDefaultScheme = (value: string): string =>
  HAS_SCHEME.test(value) ? value : `https://${value}`;

const normalizedCandidate = (input: string): string | null => {
  const trimmed = input.trim();

  return trimmed === "" ? null : withDefaultScheme(trimmed);
};

/** 入力値をリンク用の URL に整える。http / https / mailto 以外は null。 */
export const normalizeLinkUrl = (input: string): AllowedLinkUrl | null => {
  const candidate = normalizedCandidate(input);

  return candidate !== null && isAllowedLinkUrl(candidate) ? candidate : null;
};
