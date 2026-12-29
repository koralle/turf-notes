import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import { Button } from "@turf-notes/ui";
import { ChevronLeft } from "lucide-react";
import { startTransition } from "react";

/** モバイルヘッダーの戻るボタン。見た目と読み上げ名だけを持ち、挙動は画面が渡す。 */
export const MobileBackButton = ({ onBack }: { onBack: () => void }) => (
  <Button aria-label="戻る" onPress={onBack} size="icon" variant="ghost">
    <ChevronLeft aria-hidden="true" size={21} />
  </Button>
);

/** 履歴があれば戻り、直接開いたときは `to` へ移動する。 */
export const useGoBackOr = (to: "/" | "/tags") => {
  const canGoBack = useCanGoBack();
  const navigate = useNavigate();
  const router = useRouter();

  return () => {
    startTransition(async () => {
      if (canGoBack) {
        router.history.back();

        return;
      }

      await navigate({ replace: true, to });
    });
  };
};
