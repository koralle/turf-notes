const isApplePlatform =
  typeof navigator !== "undefined" &&
  /mac|iphone|ipad|ipod/iu.test(navigator.platform || navigator.userAgent);

export type ShortcutModifier = "⌘" | "Ctrl+";

/** ショートカット表記の修飾キー。Ctrl 環境では Ctrl+ に読み替える。 */
export const mod: ShortcutModifier = isApplePlatform ? "⌘" : "Ctrl+";

export const shifted = (key: string): string =>
  isApplePlatform ? `⌘⇧${key}` : `Ctrl+Shift+${key}`;
