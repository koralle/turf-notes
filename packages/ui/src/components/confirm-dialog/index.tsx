import { Trash2, X } from "lucide-react";
import type { ReactNode } from "react";
import { useTransition } from "react";
import {
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
  Text,
} from "react-aria-components";
import { css, cva } from "styled-system/css";

import { Button } from "../button";
import { ErrorBanner } from "../error-banner";

/** 背景。tag-picker のダイアログと同じ濃さと重ね順に揃える。 */
const overlay = css({
  alignItems: "center",
  bg: "rgb(0 0 0 / 0.2)",
  display: "flex",
  inset: 0,
  justifyContent: "center",
  overscrollBehavior: "contain",
  // 横向きスマホのように高さが足りない画面でも、はんれつまで送れるようにする。
  overflowY: "auto",
  // ノッチ・ホームインジケータの内側に置く（design より内側が広ければそちら）。
  paddingBlock:
    "max(var(--spacing-xl), env(safe-area-inset-top)) max(var(--spacing-xl), env(safe-area-inset-bottom))",
  paddingInline:
    "max(var(--spacing-xl), env(safe-area-inset-left)) max(var(--spacing-xl), env(safe-area-inset-right))",
  position: "fixed",
  zIndex: 30,
});

const panel = css({
  bg: "surface",
  borderColor: "border",
  borderRadius: "16px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxShadow: "0 12px 32px rgb(0 0 0 / 0.16)",
  display: "flex",
  flexDirection: "column",
  gap: "lg",
  // overflow: auto の器の中で上下中央に置く（align-items: center だけだと上端が切れる）。
  my: "auto",
  maxW: "100%",
  p: "2xl",
  w: "360px",
  "&[data-entering]": {
    animationDuration: "moderate",
    animationFillMode: "backwards",
    animationName: "enter",
    animationTimingFunction: "enter",
  },
  "&[data-exiting]": {
    animationDuration: "faster",
    animationFillMode: "backwards",
    animationName: "exit",
    animationTimingFunction: "exit",
  },
});

const header = css({
  alignItems: "center",
  display: "flex",
  gap: "lg",
});

const iconSlot = cva({
  base: {
    alignItems: "center",
    borderRadius: "999px",
    display: "flex",
    flexShrink: 0,
    h: "36px",
    justifyContent: "center",
    w: "36px",
  },
  variants: {
    variant: {
      danger: { bg: "red.50", color: "danger" },
      primary: { bg: "accentSubtle", color: "accent" },
    },
  },
});

const title = css({
  fontSize: "1rem",
  fontWeight: 600,
  m: 0,
  textStyle: "heading",
});

const description = css({
  display: "block",
  color: "fgMuted",
  fontSize: "0.8125rem",
  lineHeight: "1.7",
  m: 0,
});

const actions = css({
  alignItems: "center",
  display: "flex",
  gap: "md",
  justifyContent: "flex-end",
  mt: "xs",
});

/**
 * 取り消し前提の二択確認。開閉は呼び出し側が持ち、確定しても閉じるかどうかは
 * 呼び出し側がした action の結果で決める（失敗時は開いたまま理由を出せる）。
 * 送信中の保留・閉じ防止（Escape / overlay）はダイアログ自身が持つ。
 * 初期フォーカスは安全側のキャンセルに置く（DiscardBar と同じ）。
 */
export const ConfirmDialog = ({
  action,
  cancelLabel = "キャンセル",
  confirmLabel,
  description: text,
  error,
  icon,
  isOpen,
  onOpenChange,
  title: heading,
  variant = "primary",
}: {
  /** 確定の操作。reject しても ErrorBoundary には届かない。 */
  action?: () => void | Promise<void>;
  cancelLabel?: string;
  confirmLabel: string;
  /** 結果の説明（例: 元に戻せない旨）。 */
  description?: string;
  /** 確定に失敗したときの理由。空でなければダイアログ内に残す。 */
  error?: string | null;
  /** 見出しの横に出すアイコン。 */
  icon?: ReactNode;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  variant?: "danger" | "primary";
}) => {
  const [isPending, startTransition] = useTransition();

  return (
    <ModalOverlay
      className={overlay}
      isDismissable
      isOpen={isOpen}
      onOpenChange={(open) => {
        // 送信中は閉じない（結果が確定する前に画面が戻ると失敗に気づけない）。
        if (open || !isPending) {
          onOpenChange(open);
        }
      }}
    >
      <Modal className={panel}>
        <Dialog role="alertdialog">
          {({ close }) => (
            <>
              <div className={header}>
                {icon === undefined ? null : (
                  <span aria-hidden="true" className={iconSlot({ variant })}>
                    {icon}
                  </span>
                )}
                <Heading className={title} slot="title">
                  {heading}
                </Heading>
              </div>
              {text === undefined ? null : (
                <Text className={description} slot="description">
                  {text}
                </Text>
              )}
              {error === undefined || error === null ? null : (
                <ErrorBanner>{error}</ErrorBanner>
              )}
              <div className={actions}>
                <Button autoFocus onPress={close} variant="outline">
                  <X aria-hidden="true" size={14} />
                  {cancelLabel}
                </Button>
                <Button
                  isPending={isPending}
                  onPress={() => {
                    startTransition(async () => {
                      try {
                        await action?.();
                      } catch {
                        // Transition 内の reject は ErrorBoundary に届くためここで止める（理由は error で出す）。
                      }
                    });
                  }}
                  variant={variant === "danger" ? "dangerSolid" : "primary"}
                >
                  {variant === "danger" ? (
                    <Trash2 aria-hidden="true" size={14} />
                  ) : null}
                  {confirmLabel}
                </Button>
              </div>
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
};
