# エージェント向けの指示は検査に移し、`AGENTS.md` には検査できないことだけを残す

`AGENTS.md` に書いていたルールのうち、機械で判定できるものは lint / CI / script へ移した。残すのは、要件・用語・層の境界のように**判断が要り、コードからは導けない**ものだけにする。

移したもの:

- 「`apps/web` は DB に触らない」→ `apps/web/oxlint.config.ts` の `no-restricted-imports`（`vite.config.ts` だけ例外）。本文からは消した。
- 「`apps/web` 以外にネストした `oxlint.config.ts` を置かない」→ CI の `check` ジョブ。ネスト設定は親を置き換えるので、置かれると全パッケージの検査が静かに弱くなる。
- 「完了前に check / typecheck / test / knip / doctor / build」→ `pnpm verify`。「書きかけは `--since-last-run`」「mutation test は手で回す」→ `pnpm test:since` / `pnpm mutate:web`。コマンドの一覧は `package.json` と `README.md` が持つ。
- 「適用済みのマイグレーションを編集しない」→ CI の `migrations` ジョブ（既存）。「テストでモック DB を使わない」→ `landmines-testing/no-test-doubles`（既存）。
- 「`.agents/skills/` は生成物」→ CI の `skills` ジョブ（既存）。

## Considered Options

- **全部残す（監査前の 8.5 KB）**: コマンド表・ローカル DB・認証復旧・スキルの説明が `README.md`・`package.json`・`scripts/`・CI と二重になる。二重になった文書は片方だけ直されてずれる。
- **全部消す**: 用語・要件・層の境界は、コードを読んでも「どれが正か」は分からない。`GLOSSARY.md` を先に直す順序も、テストを弱めない方針も、機械では判定できない。
- **`AGENTS.md` を 108 B まで削る**: 1 タスクのアブレーションでは 8.5 KB と同点だった（`docs/agent-text-ablation.md`）。ただし測ったのは 1 種類のタスクだけで、判断が要る場面（仕様と衝突する依頼、新しい概念の導入）を検出力をもって測れてはいない。

## Consequences

- ルールを足したくなったら、まず lint / 型 / テスト / CI で表現できないかを見る。表現できるならそちらに足す（`AGENTS.md` は増えない）。
- `apps/web` から `@turf-notes/db` を import すると `pnpm check` が落ちる。`vite.config.ts` の `dev-vars` だけが例外。
- 新しいパッケージに `oxlint.config.ts` を置くと CI が落ちる。全パッケージに効かせたい設定は `packages/forge` に置く。
- 完了前の検査は `pnpm verify` 1 つ。CI と同じ並びなので、手元で通れば CI も通る（e2e を除く）。
- スキルは 31 個（`SKILL.md` だけで 196 KB）あるが、アブレーションの 16 本の実行で 1 つも開かれなかった。索引の行数だけが常時のコストなので、`apm.yml` を足すときは「そのタスクで本当に読むか」を先に確かめる。
