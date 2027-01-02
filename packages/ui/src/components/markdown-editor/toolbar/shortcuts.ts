const APPLE_PLATFORM = /mac|iphone|ipad|ipod/iu;

export type ShortcutModifier = "⌘" | "Ctrl+";

export const isApplePlatformName = (platform: string): boolean =>
  APPLE_PLATFORM.test(platform);

export const isApplePlatform = isApplePlatformName(
  navigator.platform || navigator.userAgent
);

export const shortcutModifierFor = (apple: boolean): ShortcutModifier =>
  apple ? "⌘" : "Ctrl+";

export const shiftedShortcutFor = (key: string, apple: boolean): string =>
  apple ? `⌘⇧${key}` : `Ctrl+Shift+${key}`;

/** ショートカット表記の修飾キー。Ctrl 環境では Ctrl+ に読み替える。 */
export const mod: ShortcutModifier = shortcutModifierFor(isApplePlatform);

export const shifted = (key: string): string =>
  shiftedShortcutFor(key, isApplePlatform);
