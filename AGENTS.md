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

競馬についての個人的なメモを書き溜めるアプリ。競馬の事実データ（出馬表・結果・オッズ）は扱わない。要件は `docs/requirements.md`、用語は `GLOSSARY.md`、決定は `docs/adr/` が正。

## 規範

- **用語を勝手に作らない**。`GLOSSARY.md` にある語を使い、新しい概念が要るときは glossary を先に更新する。
- **要件にないものを作らない**。`docs/requirements.md` の §7 スコープ外を確認する。
- **pantry の負債を持ち込まない**。未使用依存、`DynamicLink` のような過渡期コード、UI でしか止めていない制限、実体のない e2e 前提を作らない。

## ディレクトリ

- `apps/web` — TanStack Start + Panda CSS。DB に触らない。`/rpc/*` と `/api/auth/*` は `src/server.ts` が Service Binding で `apps/api` へ流す。`@turf-notes/db` を import してよいのは `vite.config.ts` の `dev-vars`（開発用ツール）だけで、`src/` からは触らない。lint / fmt は forge の `workspaceConfig` をルートの `vite.config.ts` がそのまま使う。パッケージ固有の lint は forge の `src/oxlint/index.ts` にルート相対の glob で書く
- `apps/api` — Hono + oRPC + Better Auth。`src/rpc/base.ts` の `requireAuth` で認証と DB を注入する。lint / fmt はルート設定をそのまま使う
- `packages/api-contract` — oRPC contract と Valibot スキーマ。input / output / 型付きエラーはここだけ
- `packages/db` — Drizzle スキーマとマイグレーション、開発用の DB スクリプト（compose / migrate / seed）とそのテスト。**適用済みのマイグレーションは手で編集しない** （変更は CI の `migrations` ジョブが落とす。スキーマ変更は新しいマイグレーションを足す）
- `packages/panda-preset` — デザイントークンの正本。`tokens` / `semanticTokens` / `textStyles` / `keyframes` / `conditions` / `globalCss` を持ち、`uiPresets`（preset の並び）を返すだけ。CSS も UI 部品も出さないので `panda codegen` を持たない。色は `src/palette.ts` に分け、`src/palette.test.ts` が段の規則（色相の固定・明度の単調性・間隔・sRGB の内側・使われない段が無いこと）を検査する。`apps/web/panda.config.ts` と `packages/ui/panda.config.ts` は `uiPresets` を `presets` にそのまま渡す
- `packages/ui` — データ取得もルーティングも持たない React の UI 部品。`vite.config.ts` は `panda-codegen` / `test` のタスク宣言だけを持つ（`panda codegen` は web と ui の `panda-codegen` タスク 1 か所。package.json に同名の script は置けない）。一覧・候補・文言・id は props で受ける（`useQuery` を持つ器はアプリ側）。Storybook はアプリの `.storybook` が `src/**/*.stories.tsx` を拾う
- `packages/forge` — tsconfig / oxlint / oxfmt の共通設定と、Oxlint の JS プラグイン（`@turf-notes/oxlint-plugin` と Panda CSS のプラグイン）。Oxlint の JS プラグインは 1 プロセス 1 つの Panda プロジェクトしか読めないため、Panda の入口は `src/panda/web.ts` と `src/panda/ui.ts` に分け、`@turf-notes/forge/panda/*` として jsPlugin から読む。lint 設定は `src/oxlint/index.ts` にまとめる（Panda のルール表は `panda.ts`、Vitest プリセットの差し替えは `vitest.ts`）

## スキル

`.agents/skills/` は `skills` CLI が `skills-lock.json` から配置する生成物。手で編集しない。e2e のスキル（`.agents/skills/e2e/`）だけは例外で `e2e init` が置く（git 管理外）。消えたら `pnpm exec e2e init --yes --skills .agents/skills --mcp none` で戻す。`skills` は root の devDependency（バージョンは `pnpm-workspace.yaml` の `tooling` catalog で固定）。

- 復元: `pnpm skills:install`（= `skills install -a pi -y`）。`-a pi` は `.agents/skills` を直接書く指定で、省くと `.claude/skills` に symlink を作る
- 追加: `pnpm exec skills add <owner>/<repo>@<commit> -s <name> [-s <name>...] -a pi -y`。`-s` はカンマ区切り不可。1 repo から複数取るなら `-s` を繰り返す
- 更新: 新しい commit を指定して `add` し直す（`skills update` は commit pin 済みの lock では no-op）。上げる前に `.agents/skills/<name>` の `name:` がディレクトリ名と一致しているか確認する
- 検査: `pnpm skills:check`（配置物の改変・欠落）。lock に無いエントリは `skills check` が見ないので、CI の `skills` ジョブが `jq` でキー集合と突き合わせている。この終了コードがゲートそのものなので、`skills` を上げたら「`SKILL.md` を 1 行書き換えると exit 1」「`.agents/skills` を退避すると exit 1」になることを手で確かめる

npm パッケージ同梱のスキルは Intent が読む（`package.json` の `intent.skills`）。

`impeccable` はユーザーが明示的に指示したときだけ使う。UI の変更を頼まれただけでは起動しない（`$impeccable` の明示、またはデザインの批評・監査の依頼があったときだけ）。

## コマンド

| コマンド | 説明 |
| --- | --- |
| `pnpm dev` | web を Portless 経由で起動（`https://turf-notes.localhost`、linked worktree では `https://<hash8>.turf-notes.localhost`）+ api（auxiliary worker） |
| `pnpm dev:setup` | ローカル DB の作り直し（down → up → migrate → 開発ユーザー → seed） |
| `pnpm db:up` / `pnpm db:down` | ローカル DB の起動（migrate 込み）／停止（worktree ごとに独立したコンテナ） |
| `pnpm db:seed` | 開発用のサンプルデータ（メモ・タグ・参照）を投入 |
| `pnpm check` / `pnpm fix` | Vite+ の `vp check`（Oxlint + Oxfmt + 型検査。先に `vp run -r panda-codegen` を回す） |
| `pnpm check:ci` | CI 用の `pnpm check`。`--continue-on-error` で整形・lint・型の失敗を 1 回で出す |
| `pnpm run doctor` | React Doctor（`doctor.config.ts`。apps/web と packages/ui の React 診断） |
| `pnpm typecheck` | ルート + 全パッケージの型検査（`vp check --no-fmt --no-lint` 1 回） |
| `pnpm test` | Vitest |
| `pnpm test:e2e` | e2e（ブラウザ e2e。使い捨て DB を Testcontainers で立てるので `pnpm db:up` は不要。ポートは自動割り当て。テストは書き直し中で未整備） |
| `pnpm knip` | 未使用依存・export の検出 |
| `pnpm skills:install` | `.agents/skills` を `skills-lock.json` から復元する |
| `pnpm skills:check` | 配置物が `skills-lock.json` と一致しているか確認する |
| `pnpm mutate` | mutation test（`@mizchi/mutator`。対象は `packages/domain` だけ。api は Testcontainers と判定の揺れで数字にならないので入れていない）。CI では回さず、手で回す。web は `pnpm --filter @turf-notes/web exec mutator --config vitest.mutate.config.ts --include 'src/features/memo/memo-editor/lib/**'` で範囲を絞って回す（mutator の setup はブラウザのプロジェクトに読み込めないので、ブラウザのテストでしか見ていないソースは対象外） |
| `pnpm build` | 全パッケージのビルド |
| `pnpm --filter @turf-notes/web analyze:bundle` | client バンドルの分析レポートを `apps/web/.bundle-report/`（`client.md` と `client.json`）に出す。通常のビルドには影響しない |

書きかけの変更で全件を回さない。Vitest の `--since-last-run` は「前回の実行から変更されたファイルを読むテスト」だけを選ぶ（記録は各パッケージの `node_modules/.vite/vitest`。初回だけ全件）。該当が無ければ api の Testcontainers も起動しない。前回の実行で読まれなかったファイル（新しい `.env` や `__mocks__`）は追えないので、完了前の `pnpm test` は省かない。

```sh
# web は unit だけ（browser と Storybook は完了前の全件で回す）
pnpm --filter @turf-notes/web exec vitest run --since-last-run --project=unit
pnpm --filter @turf-notes/api exec vitest run --since-last-run
```

コードを変更したら、完了前に `pnpm check && pnpm typecheck && pnpm test && pnpm knip && pnpm run doctor && pnpm build` を通す（e2e は Docker とモデルのログインが要るため任意: `pnpm test:e2e`）。CI はこれに Storybook のビルドとマイグレーションの追記チェックを足したものを回す。ネットワークが無い環境では、Socket への問い合わせをする供給網スコアだけ `pnpm run doctor --no-supply-chain` で切る。

## 認証の復旧

本番はパスキーのみで運用している（`users.password_sign_in_enabled = false`）。復旧はサーバー上でのみ可能: `enable-password` で戻し、必要なら `set-password` で差し替える。

## ローカル DB

`pnpm db:up` で libSQL サーバーを起動し、続けて同じパッケージのマイグレーションを適用する（`tmpfs` でコンテナを作るたびに空になるため）。DB ごと作り直すときは `pnpm dev:setup`（down → up → migrate → 開発ユーザー → seed）。コンテナは worktree ごとに独立している（compose のプロジェクト名は作業ツリーのパスから作る）ので、worktree を並べて開発しても衝突しない。ホスト側のポートは Docker の自動割り当てで、`pnpm db:up` が実際の番号を `apps/api/.dev.vars` に書く。Node のスクリプトは `@turf-notes/db/dev` の `resolveDevDbUrl()` で Docker に問い合わせる。停止は `pnpm db:down`。

開発用のサンプルデータは `pnpm db:seed`（`packages/db/scripts/seed.ts`）。既存のユーザーに紐づけるので、先に `create-user` でユーザーを作る。seed は自分のメモ・タグ・参照を固定 ID で作り直すので、何度流しても同じ結果になる（手で作ったメモは消さない）。

テストも同じく実 libSQL を使う（モック DB は使わない）。Vitest の `globalSetup`（`apps/api/src/test-global-setup.ts`）が Testcontainers でコンテナを立て、開発用（`pnpm db:up`）のコンテナとは別の使い捨て DB になる。テストは各ケースの前に全テーブルを消す。

## UI

UIの変更時には以下のルールを適用する。

- PRには変更前後におけるスクリーンショットを付与する。
  - PCレイアウト
  - タブレットのレイアウト（縦・横）
  - スマホのレイアウト（縦・横）
- agent-browser（`pnpm exec agent-browser`）または Chrome DevTools MCP で検証する

End-to-end tests use e2e; read .agents/skills/e2e/SKILL.md before writing or running one. そのスキルは `pnpm exec e2e init` が配置する生成物なので git 管理外。
