# AGENTS.md

<!-- intent-skills:start -->

## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement. Before editing files for a substantial task:

- Run `pnpm exec intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm exec intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.

<!-- intent-skills:end -->

## プロジェクト概要

競馬についての個人的なメモアプリ。競馬の事実データ（出馬表・結果・オッズ）は扱わない。要件は `docs/requirements.md`、用語は `GLOSSARY.md`、決定は `docs/adr/` が正。

## 規範

- **用語を勝手に作らない**。`GLOSSARY.md` の語を使い、新しい概念が要るときは glossary を先に直す。
- **要件にないものを作らない**。`docs/requirements.md` の §7（スコープ外）を見る。
- テストを通すためにテスト・型・リントを弱めない。**新しい決まりはまず lint / CI / テストで表現する**（ADR-0007）。近道は検査側で止める（この文書ではなく lint / CI / テストに足す）。

## 層

- `apps/web` — TanStack Start + Panda CSS。DB に触らない（lint が `@turf-notes/db` の import を止める。例外は `vite.config.ts` の `dev-vars`）。`/rpc/*` と `/api/auth/*` は `src/server.ts` が Service Binding で `apps/api` へ流す。
- `apps/api` — Hono + oRPC + Better Auth。`src/rpc/base.ts` の `requireAuth` が認証と DB を注入する。
- `packages/api-contract` — input / output / 型付きエラーはここだけ。
- `packages/db` — スキーマ変更は新しいマイグレーションを足す（適用済みの編集は CI が落とす）。
- `packages/forge` — tsconfig / oxlint / oxfmt の共通設定。**ネストした oxlint 設定は親を置き換える**ので、全パッケージに効かせたいものは forge に置く（`apps/web` 以外のネスト設定は CI が落とす）。

## 完了前

`pnpm verify`（check → typecheck → test → knip → doctor → build）。e2e（`pnpm test:e2e`）は Docker とモデルのログインが要るので任意。オフラインでは `pnpm run doctor --no-supply-chain`。

書きかけの確認は `pnpm test:since`（前回の実行から変更されたファイルを読むテストだけ。新しい `.env` などは追えない）。mutation test は CI に載せていないので手で回す（`pnpm mutate` / `pnpm mutate:web`）。

## スキル

`.agents/skills/` は `apm.yml` からの生成物（CI が `apm.lock.yaml` と照合する）。足す・消すは `apm.yml` を直して `apm install`。e2e だけ `pnpm exec e2e init` が置く（git 管理外）ので、書く前に `.agents/skills/e2e/SKILL.md` を読む。npm パッケージ同梱のスキルは Intent が読む（`package.json` の `intent.skills`）。

## UI

UI を変えたら PR に変更前後のスクリーンショット（PC / タブレット縦横 / スマホ縦横）を付け、Playwright MCP か Chrome DevTools MCP で確認する。
