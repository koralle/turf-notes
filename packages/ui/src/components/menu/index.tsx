import { EllipsisVertical } from "lucide-react";
import type { ReactNode } from "react";
import { Suspense, lazy, useId, useRef, useState } from "react";
import { Button as AriaButton } from "react-aria-components";
import { css } from "styled-system/css";

export interface MenuAction {
  danger?: boolean;
  icon?: ReactNode;
  id: string;
  label: string;
}

const trigger = css({
  alignItems: "center",
  borderRadius: "sm",
  color: "textSecondary",
  cursor: "pointer",
  display: "inline-flex",
  flexShrink: 0,
  h: { base: "touchTarget", md: "controlLg" },
  justifyContent: "center",
  transitionDuration: "faster",
  transitionProperty: "transform, background-color",
  transitionTimingFunction: "standard",
  w: { base: "touchTarget", md: "controlLg" },
  "&[data-pressed]": { transform: "scale(0.97)" },
  _focusVisible: {
    outline: "focusRing",
    outlineColor: "focusRing",
    outlineOffset: "hair",
  },
  _hover: { bg: "bgHover", color: "textPrimary" },
  _pointerCoarse: { h: "touchTarget", w: "touchTarget" },
});

const MenuBody = lazy(async () => {
  const body = await import("./menu-body");

  return { default: body.MenuBody };
});

/**
 * 溢れる操作を開く「…」ボタン。右寄せで開く。項目は呼び出し側が差し込む。
 * ポップオーバーの中身（と react-aria の Menu）は開くまで読み込まない（`./menu-body`）。
 * 閉じるアニメーションのため、一度開いたらマウントは保つ。
 */
export const Menu = ({
  items,
  label,
  onAction,
}: {
  items: MenuAction[];
  /** トリガーの読み上げ名（例: その他の操作）。 */
  label: string;
  /** 選ばれた項目の id を知らせる。 */
  onAction: (id: string) => void;
}) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const triggerId = useId();
  const menuId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [shown, setShown] = useState(false);
  // 開いたときにどの項目へフォーカスを移すか（MenuTrigger と同じく ↑ は末尾、他は先頭）。
  const [focusStrategy, setFocusStrategy] = useState<"first" | "last">("first");

  const open = (strategy: "first" | "last") => {
    setShown(true);
    setFocusStrategy(strategy);
    setIsOpen(true);
  };

  return (
    <>
      <AriaButton
        {...(isOpen ? { "aria-controls": menuId } : {})}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={label}
        className={trigger}
        id={triggerId}
        onKeyDown={(event) => {
          // WAI-ARIA の menu button は ↓/↑ でも開く（Enter/Space は押下で開く）。
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            open(event.key === "ArrowUp" ? "last" : "first");
          }
        }}
        onPress={() => {
          if (isOpen) {
            setIsOpen(false);
          } else {
            open("first");
          }
        }}
        ref={triggerRef}
      >
        <EllipsisVertical aria-hidden="true" size={20} />
      </AriaButton>
      {shown ? (
        <Suspense fallback={null}>
          <MenuBody
            autoFocus={focusStrategy}
            isOpen={isOpen}
            items={items}
            labelId={triggerId}
            menuId={menuId}
            onAction={onAction}
            onOpenChange={setIsOpen}
            triggerRef={triggerRef}
          />
        </Suspense>
      ) : null}
    </>
  );
};
