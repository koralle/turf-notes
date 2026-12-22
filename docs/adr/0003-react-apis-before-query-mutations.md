# サーバー状態の変更だけを TanStack Query に任せ、それ以外は React の公式 API を使う

React 19 の公式 API（`useTransition` / `useOptimistic` / `useActionState`）には、mutation の結果を保持する場所が無い。`useMutation` を外すと、保留状態・エラー・キャッシュの再取得を画面ごとに手で持つことになり、読み取り側に残る `useQuery` の `queryClient` 依存も消えない。そこで、責務を次のように分ける。

- サーバーの状態を変える操作（作成・更新・削除・設定変更）は `useMutation` とし、成功時は `queryClient` を無効化する。
- サーバーの状態を変えない非同期処理（JSON エクスポートなど）は mutation にしない。保留状態は `useTransition` で持つ。
- 画面の見え方（確定前の行など）に楽観表示が要るときは TanStack Query 側で作る。`useOptimistic` を Query のデータに重ねない（Query は `useSyncExternalStore` で購読しており同期更新扱いになるため、再取得完了時にサーバーの新しい値へ楽観値が二重に乗る。TanStack/query #9742）。1か所だけなら `variables` / `useMutationState` を読み、複数箇所なら `onMutate` でキャッシュを書き換える。現時点で楽観表示の要る画面は無い。

## Considered Options

- **全部 React の公式 API にする**: mutation ごとに `useState` と `useTransition` を組み、`invalidateQueries` を自分で呼ぶ。行数は減らず、8 箇所で同じ状態機械が重複する。
- **読み取りも Router の loader に移す**: `@tanstack/react-query` を依存から消せて一貫するが、読み取り側の移行（SSR・preload・params 連動）が別途必要で、mutation 側の利益は小さい。取得の置き場所は `docs/adr/0004-router-warms-query-cache.md` で決め直した（loader で温め、画面は `useQuery` で読む）。
- **現状のまま**: サーバー状態を変えないエクスポートまで mutation 扱いになり、mutation という言葉の意味が濁る。

## Consequences

- mutation のエラーは `.error` から導出し、`useState` に写さない（表示の二重管理をしない）。Better Auth のように失敗を返り値で返す API は、`mutationFn` の中で例外に揃える。
- `startTransition` の中で `mutateAsync` を呼ぶときは、呼び出し側で reject を捕捉する（捕捉しないと最寄りの ErrorBoundary に落ち、インライン表示にならない）。通常の mutation は `onSuccess` で無効化の Promise を返す形を基本とし、楽観キャッシュ書換をしたときだけ `onSettled` で無効化する（同時に走る mutation がある場合は `queryClient.isMutating() === 1` のときだけ）。
- 楽観表示の仮データは操作が終わるまでだけ有効で、終わったらサーバーのデータで置き換わる。仮の id は確定するまでリンク先を持たない。
- 読み取りを loader に移して `@tanstack/react-query` を外す判断をしたとき、この分担は見直す。
