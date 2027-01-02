import { isAllowedLinkUrl } from "./allowed-url";

export type LinkOpener = (
  href: string,
  target: string,
  features: string
) => void;

const openInWindow: LinkOpener = (href, target, features) => {
  // pi-lens-ignore: no-open-redirect -- isAllowedLinkUrl で許可された URL だけを渡している
  window.open(href, target, features);
};

export const openLinkUrl = (
  href: string,
  open: LinkOpener = openInWindow
): void => {
  if (!isAllowedLinkUrl(href)) {
    return;
  }

  open(href, "_blank", "noopener,noreferrer");
};
