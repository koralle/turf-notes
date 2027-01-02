import type { Tagged } from "type-fest";

const ALLOWED_URL = /^(?:https?|mailto):/iu;

export type AllowedLinkUrl = Tagged<string, "AllowedLinkUrl">;

export const isAllowedLinkUrl = (href: string): href is AllowedLinkUrl =>
  ALLOWED_URL.test(href);
