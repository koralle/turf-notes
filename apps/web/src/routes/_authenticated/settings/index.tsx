import { createFileRoute } from "@tanstack/react-router";
import { css } from "styled-system/css";

import { passkeysQuery } from "../../../features/auth/queries";
import { authMethodsQuery } from "../../../rpc/queries";
import { AccountSection } from "./-components/account-section";
import { DataSection } from "./-components/data-section";
import { PasskeySection } from "./-components/passkey-section";
import { PasswordSection } from "./-components/password-section";
import { ThemeSection } from "./-components/theme-section";

export const Route = createFileRoute("/_authenticated/settings/")({
  loader: async ({ context }) => {
    // 画面ごとに出すセクションが違うので、両方を温めてから描く。
    // 片方がコケても設定画面は出す（各セクションは既定値で描ける。エラーはキャッシュに残る）。
    try {
      await Promise.all([
        context.queryClient.query(passkeysQuery),
        context.queryClient.query(authMethodsQuery),
      ]);
    } catch {
      // ここでは投げない。
    }
  },
  head: () => ({ meta: [{ title: "設定 · Turf Notes" }] }),
  staticData: { topBar: true },
  component: SettingsPage,
});

const wrap = css({
  // oxlint-disable-next-line panda-web/prefer-token -- 単発の固有寸法・光学調整（トークンを増やすと選び分けられないため局所許可）
  maxWidth: "40rem",
  mx: { base: "auto", _sidebar: "0" },
  // 文字を大きくしても長い語やボタンが横にはみ出さないように折り返す。
  "& button": { maxWidth: "full", textAlign: "center", whiteSpace: "normal" },
  px: "page",
  py: { base: "2xl", md: "4xl" },
  w: "full",
});

function SettingsPage() {
  return (
    <div className={wrap}>
      <h1
        className={css({
          fontSize: "display",
          m: 0,
          textStyle: "heading",
        })}
      >
        設定
      </h1>
      <AccountSection />
      <ThemeSection />
      <PasskeySection />
      <PasswordSection />
      <DataSection />
    </div>
  );
}
