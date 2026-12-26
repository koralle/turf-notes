import { useHotkey } from "@tanstack/react-hotkeys";
import { startTransition, useState } from "react";

/** 検索モーダルの開閉と Mod+K の割り当て。 */
export const useSearchLauncher = ({ hotkey }: { hotkey: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);

  const updateIsOpen = (open: boolean) => {
    startTransition(() => {
      setIsOpen(open);
    });
  };

  useHotkey(hotkey ? "Mod+K" : undefined, () => {
    updateIsOpen(true);
  });

  const open = () => {
    updateIsOpen(true);
  };

  return { isOpen, open, setIsOpen: updateIsOpen };
};
