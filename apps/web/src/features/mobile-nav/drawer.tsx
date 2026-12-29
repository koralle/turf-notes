import { sidebarMedia } from "@turf-notes/panda-preset/sidebar";
import { BrandMark, Button } from "@turf-notes/ui";
import { X } from "lucide-react";
import type { RefObject } from "react";
import { Dialog, Modal, ModalOverlay } from "react-aria-components";

import { AccountRow } from "../sidebar/account-row";
import { MainNav } from "../sidebar/main-nav";
import { RecentTags } from "../sidebar/recent-tags";
import {
  brand,
  closeButton,
  dialog,
  drawer,
  drawerHead,
  drawerScroll,
  DRAWER_ID,
  overlay,
  productName,
} from "./styles";

/** モバイルのドロワー本体（`../index` の `MobileNavDrawer` から lazy で呼ぶ）。 */
export const MobileNavDrawer = ({
  isOpen,
  onNavigate,
  onOpenChange,
  openedPathname,
  pathname,
}: {
  isOpen: boolean;
  onNavigate: () => void;
  onOpenChange: (isOpen: boolean) => void;
  openedPathname: RefObject<string>;
  pathname: string;
}) => (
  <ModalOverlay
    className={overlay}
    isDismissable
    isOpen={isOpen}
    onOpenChange={onOpenChange}
    restoreFocus={({ defaultTarget }) => {
      if (
        pathname !== openedPathname.current ||
        window.matchMedia(sidebarMedia).matches
      ) {
        return document.querySelector("#main-content");
      }

      return defaultTarget;
    }}
  >
    <Modal className={drawer}>
      <Dialog aria-label="メニュー" className={dialog} id={DRAWER_ID}>
        <div className={drawerHead}>
          <div className={brand}>
            <BrandMark size={24} />
            <span className={productName}>Turf Notes</span>
          </div>
          <Button
            aria-label="メニューを閉じる"
            className={closeButton}
            onPress={() => {
              onOpenChange(false);
            }}
            size="icon"
            variant="ghost"
          >
            <X aria-hidden="true" nonScalingStroke size={21} />
          </Button>
        </div>
        <div className={drawerScroll}>
          <MainNav onNavigate={onNavigate} />
          <RecentTags onNavigate={onNavigate} />
        </div>
        <AccountRow onNavigate={onNavigate} />
      </Dialog>
    </Modal>
  </ModalOverlay>
);
