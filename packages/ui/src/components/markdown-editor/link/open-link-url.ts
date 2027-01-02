import { isAllowedLinkUrl } from "./allowed-url";

export const openLinkUrl = (href: string): void => {
  if (!isAllowedLinkUrl(href)) {
    return;
  }

  // pi-lens-ignore: no-open-redirect -- http / https / mailto だけを上で通している
  window.open(href, "_blank", "noopener,noreferrer");
};
