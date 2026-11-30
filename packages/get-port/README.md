# @turf-notes/get-port

空いている TCP ポートを 1 つ返す、リポジトリ内専用の小さなパッケージ。

[sindresorhus/get-port](https://github.com/sindresorhus/get-port)（MIT、v7.2.0）をもとにしています。著作権表示と許諾文は [LICENSE](./LICENSE) にそのまま置いています。

## 使い方

```ts
import { getPort, portNumbers } from "@turf-notes/get-port";

await getPort(); // OS が空いている番号を返す
await getPort({ port: 5173 }); // 5173 が使えれば 5173、だめなら OS に任せる
await getPort({ port: portNumbers(5173, 5272) }); // 範囲の先頭から順に試す
```

## 元から変えた点

- JavaScript から TypeScript に書き直した（型定義を別ファイルに置かない）
- Node の標準モジュールだけで書く（元と同じく依存なし）
- `new Promise` を使わず `node:events` の `once` で待つ
- 公開 API を、このリポジトリで使うものだけに絞った
  - 残した: `getPort({ port, host })`、`portNumbers(from, to)`
  - 省いた: `exclude`・`reserve` オプションと `clearLockedPorts()`
    - `exclude` と `reserve` は使っていない。`clearLockedPorts` は `reserve` のために用意されているものなので一緒に省いた
  - 省いたオプションに合わせて、`exclude` の引数検証も入れていない
- 動きは元の実装に合わせている
  - `port` の候補を順に試し、どれも使えなければ `port: 0` で OS に任せる
  - `host` を省略したときは `undefined`・`0.0.0.0`・ネットワークインターフェースのアドレスのすべてで listen できるかを確かめる（`EADDRNOTAVAIL` / `EINVAL` だけは「そのアドレスが無い」として読み飛ばす）
  - 返した番号は `young` に入れ、15 秒ごとに `old` へ移して `young` を作り直す。`old` と `young` のどちらかにある番号は返さない
- 動きが元と違う点が 1 つある。listen に失敗した候補は、理由を問わず「使えない」として次の候補へ進む。元の実装は `EADDRINUSE` / `EACCES` 以外のエラーを投げるが、ここでは握りつぶしている（開発用のポート探しに、理由の分岐は要らないため）
- テストは [Vitest](https://vitest.dev) で書き直した（元は ava）

## テスト

```sh
pnpm --filter @turf-notes/get-port test
```
