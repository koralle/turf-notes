import { Link, useRouterState } from "@tanstack/react-router";
import { sidebarMedia } from "@turf-notes/panda-preset/sidebar";
import { Button, MobileHeader, buttonClass } from "@turf-notes/ui";
import { Menu, Plus } from "lucide-react";
import {
  Suspense,
  lazy,
  startTransition,
  useEffect,
  useRef,
  useState,
} from "react";
import { cx } from "styled-system/css";

import { useMemoPathOriginState } from "../memo/memo-back";
import { MobileSearchButton } from "../search";
import { DRAWER_ID, newMemo } from "./styles";

const loadDrawer = async () => await import("./drawer");

const MobileNavDrawer = lazy(async () => {
  const drawer = await loadDrawer();

  return { default: drawer.MobileNavDrawer };
});

/**
 * モバイルのトップレベル画面（ホーム・タグ・設定）の上部バーとドロワー。
 * PC サイドバーと同じ中身を再利用し、検索はヘッダーに置く。
 * ドロワーは開くまで読み込まない（`./drawer`）。
 */
export const MobileNav = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const newMemoState = useMemoPathOriginState();

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const openedPathname = useRef(pathname);

  // 回転などで 2 カラムとの境界をまたいだら、ドロワーを残さず閉じる。
  useEffect(() => {
    const media = window.matchMedia(sidebarMedia);

    const onChange = () => {
      setIsOpen(false);
    };

    media.addEventListener("change", onChange);

    return () => {
      media.removeEventListener("change", onChange);
    };
  }, []);

  const openMenu = () => {
    openedPathname.current = pathname;
    setHasOpened(true);
    void loadDrawer();
    setIsOpen(true);
  };

  const handleNavigate = () => {
    startTransition(() => {
      setIsOpen(false);
    });
  };

  return (
    <>
      <MobileHeader
        leading={
          <Button
            aria-controls={DRAWER_ID}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            aria-label="メニュー"
            onPress={openMenu}
            size="icon"
            variant="ghost"
          >
            <Menu aria-hidden="true" nonScalingStroke size={22} />
          </Button>
        }
        trailing={
          <>
            <MobileSearchButton />
            <Link
              aria-label="新規メモ"
              className={cx(
                buttonClass({ size: "icon", variant: "subtle" }),
                newMemo
              )}
              state={newMemoState}
              to="/memos/new"
            >
              <Plus aria-hidden="true" nonScalingStroke size={20} />
            </Link>
          </>
        }
      />
      {hasOpened ? (
        <Suspense fallback={null}>
          <MobileNavDrawer
            isOpen={isOpen}
            onNavigate={handleNavigate}
            onOpenChange={setIsOpen}
            openedPathname={openedPathname}
            pathname={pathname}
          />
        </Suspense>
      ) : null}
    </>
  );
};
