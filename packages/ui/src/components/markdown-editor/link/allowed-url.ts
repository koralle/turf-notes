const ALLOWED_URL = /^(?:https?|mailto):/iu;

export const isAllowedLinkUrl = (href: string): boolean =>
  ALLOWED_URL.test(href);
