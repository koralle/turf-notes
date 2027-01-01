const ALLOWED_URL = /^(?:https?|mailto):/iu;
const HAS_SCHEME = /^[a-z][a-z\d+.-]*:/iu;

/** 入力値をリンク用の URL に整える。http / https / mailto 以外は null。 */
export const normalizeLinkUrl = (input: string): string | null => {
  const trimmed = input.trim();

  if (trimmed === "") {
    return null;
  }

  const url = HAS_SCHEME.test(trimmed) ? trimmed : `https://${trimmed}`;

  return ALLOWED_URL.test(url) ? url : null;
};

const isAllowedLinkUrl = (href: string): boolean => ALLOWED_URL.test(href);

export const openLinkUrl = (href: string): void => {
  if (!isAllowedLinkUrl(href)) {
    return;
  }

  // pi-lens-ignore: no-open-redirect -- http / https / mailto だけを上で通している
  window.open(href, "_blank", "noopener,noreferrer");
};
