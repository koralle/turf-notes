import { Link, useRouterState } from "@tanstack/react-router";
import { sidebarMedia } from "@turf-notes/panda-preset/sidebar";
import { BrandMark, Button } from "@turf-notes/ui";
import { Menu, Plus } from "lucide-react";
import {
  Suspense,
  lazy,
  startTransition,
  useEffect,
  useRef,
  useState,
} from "react";

import { MobileSearchButton } from "../search";
import {
  brand,
  DRAWER_ID,
  headerActions,
  headerLeading,
  iconButton,
  newMemo,
  productName,
  topBar,
} from "./styles";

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
      <header className={topBar}>
        <div className={headerLeading}>
          <Button
            aria-controls={DRAWER_ID}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            aria-label="メニュー"
            className={iconButton}
            onPress={openMenu}
            variant="ghost"
          >
            <Menu aria-hidden="true" nonScalingStroke size={22} />
          </Button>
          <div className={brand}>
            <BrandMark size={26} />
            <span className={productName}>Turf Notes</span>
          </div>
        </div>
        <div className={headerActions}>
          <MobileSearchButton />
          <Link aria-label="新規メモ" className={newMemo} to="/memos/new">
            <Plus aria-hidden="true" nonScalingStroke size={20} />
          </Link>
        </div>
      </header>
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
