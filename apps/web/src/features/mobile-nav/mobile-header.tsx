import { MobileHeader as UiMobileHeader } from "@turf-notes/ui";
import type { ComponentProps } from "react";

import { BrandLink } from "../../components/brand-link";

type MobileHeaderProps = Omit<ComponentProps<typeof UiMobileHeader>, "brand">;

/**
 * モバイル共通の上部バー。ブランドは常にホームへのリンクにする。
 * 画面は `leading` / `trailing` だけを渡せばよく、ロゴ導線の付け忘れが起きない。
 */
export const MobileHeader = (props: MobileHeaderProps) => (
  <UiMobileHeader {...props} brand={<BrandLink size={24} />} />
);
