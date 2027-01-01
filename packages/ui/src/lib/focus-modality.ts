import { useEffect } from "react";

let users = 0;

const onPointerDown = () => {
  document.documentElement.dataset["focusModality"] = "pointer";
};

const onKeyDown = (event: KeyboardEvent) => {
  if (event.key !== "Tab") {
    return;
  }

  document.documentElement.dataset["focusModality"] = "keyboard";
};

/**
 * 最後の操作がポインタかキーボードかを `<html data-focus-modality>` に記録する。
 * テキスト入力はクリックでも `:focus-visible` に一致するため、編集欄のリングは
 * キーボードで入ったときだけ出す。
 */
export const useFocusModality = () => {
  useEffect(() => {
    users += 1;

    if (users === 1) {
      document.addEventListener("pointerdown", onPointerDown, true);
      document.addEventListener("keydown", onKeyDown, true);
    }

    return () => {
      users -= 1;

      if (users === 0) {
        document.removeEventListener("pointerdown", onPointerDown, true);
        document.removeEventListener("keydown", onKeyDown, true);
        delete document.documentElement.dataset["focusModality"];
      }
    };
  }, []);
};
