# レスポンシブ設計

幅の決め方は「端末名」ではなく「中身が入るか」で決める。ルールの実体は `packages/ui/panda-preset.ts`（トークン・条件・コンテナ段）にあり、この文書はその理由と使い方の要約。

## 1. 誰に聞くか

| 対象 | 聞く相手 | 書き方 |
| --- | --- | --- |
| 画面の骨格（サイドバー / 下タブ） | viewport | `md`（`42.25em`） |
| 部品の形（エディタの2カラム、カードの余白） | 自分の箱 | `container: "pane / inline-size"` + `@pane/split` |
| 入力手段（触る / マウス） | `pointer` | `_pointerFine` / `_pointerCoarse` |
| 高さ（横向きスマホ） | viewport の高さ | `_shortTouch`（`max-height: 32.5em` かつ coarse） |

viewport の幅を部品が読むと、サイドバーの有無・分割表示・拡大で同じ画面幅でも中身の幅が変わったときに嘘になる。部品は必ず自分のコンテナに聞く。

## 2. 幅の段

### `md` = 42.25em（ページシェル専用）

ホーム上部バーの中身は `22.875rem`（検索 + 新規ボタン + 隙間、実測 366px）。両端の余白を入れると `26.3125rem`（実測 421px）で、サイドバー `15.25rem` を足すと `41.5625rem`（665px）。折り返さない余裕 `0.6875rem`（実測 11px）を足して `42.25rem` = `42.25em`。既定文字サイズを大きくしている人ほど早く切り替わるよう `em` で書く（サイドバーと余白も `rem` なので同じ比率で伸びる）。

- これ未満: 下タブバー（タブは3つ）、サブ画面はモバイルヘッダー
- これ以上: サイドバー。ただし `_shortTouch`（横向きスマホ）は下タブに戻す

### コンテナ段（`packages/ui/panda-preset.ts` の `containers`）

| 段 | 値 | 何ができる幅か | 使う場所 |
| --- | --- | --- | --- |
| `row` | `30rem` | 1行に横並び（見出し + 時刻、カードの 4xl 余白） | メモ詳細カードの余白 |
| `split` | `50rem` | 2ペイン（本文 25rem + 右レール 18.5rem + 左右 6rem） | メモエディタ |

使い方:

```ts
const root = css({ container: "pane / inline-size" });
const rail = css({ width: { base: "auto", "@pane/split": "296px" } });
```

`pane` は「その部品の箱」の名前。入れ子になっても、いちばん近い `pane` が基準になる。

### 列の幅

どの列にも上限を置き、余った幅は左右の余白に分ける（`mx: auto` + `w: 100%`）。片側にだけ余白を残すと、広い画面で列が未完成に見える。

| 場所 | 上限 |
| --- | --- |
| ホームの一覧と上部バー、タグ一覧、タグ／レースの見出しと一覧 | `measurePage`（`90rem`） |
| メモ詳細 | `measurePadded`（`measure` + 左右のページ余白） |
| エディタの本文列 | `measure`（`70rem`。右レールは右端） |
| 設定 `40rem`、サインイン `400px` | フォームの幅 |

`measure` は `70rem`（15px の文字で 75 文字以内）。`measurePage` は一覧用の `90rem` で、13px の抜粋が 100 文字前後に収まる幅。どちらもこれより広い画面では余白が増える（行長を伸ばさない）。設定の `40rem` は OS の文字サイズ設定で root が大きくなると一緒に広がる。

`main` は flex の縦並びなので、`mx: auto` で中央に置くときは `w: 100%` を必ず一緒に置く（auto マージンだけだと内容幅まで縮む）。

**罠**: コンテナは必ず外側に置く。カード自身に `container` を付けて自分の `padding` を `@container` で切り替えても効かない（要素は自分自身をクエリできない）。メモ詳細は外側の `wrap` が `container: pane` を持ち、カードの 4xl 余白が列の内容幅（= カード幅）で決まる。

## 3. fluid（連続的に変える値）

`clamp(最小, 切片rem + 傾きvw, 最大)` で書く。切片に rem を残すのは、拡大したときに vw だけの値が縮むため（ズームで CSS 幅は半分になる）。文字の最大は最小の 2.5 倍まで（200% 拡大で読める）。

| トークン | 値 | 範囲 |
| --- | --- | --- |
| `spacing.page`（左右） | `clamp(1rem, 0.25rem + 3.5vw, 2rem)` | 16px → 32px（343px / 800px で頭打ち） |
| `spacing.pageTop`（ページ上部） | `clamp(1rem, 0.6087rem + 1.7391vw, 2rem)` | 16px → 32px（ホーム・タグ一覧・メモ詳細・設定） |
| `spacing.pageTopCompact`（一覧の見出し） | `clamp(0.75rem, 0.4565rem + 1.3043vw, 1.5rem)` | 12px → 24px（タグ詳細・レース） |
| `fontSizes.pageTitle` | `clamp(1.0625rem, 1.0136rem + 0.2174vw, 1.1875rem)` | 17px → 19px |
| `fontSizes.pageTitleLarge` | `clamp(1.25rem, 1.1522rem + 0.4348vw, 1.5rem)` | 20px → 24px |

fluid にしてよいのは余白とページ見出しだけ。ボタン・入力欄・アイコン・行の高さ・境界線・角丸は設計の固定値のまま（画面幅で大きくなると業務ツールが Web ページに見える）。

OS の文字サイズ設定は `apps/web/src/routes/__root.tsx` の `<meta name="text-scale" content="scale">` で root に反映する。本文も余白も rem / em、breakpoint も em なので、指定どおりレイアウトごと伸びる（未対応ブラウザは既定の 16px のまま。root の `font-size` は上書きしない）。

## 4. 入力手段

- 幅でタッチを推測しない。`(pointer: coarse)` ではなく `(any-pointer: coarse)` で分ける。タブレットは広くても指、狭い PC 窓はマウス、タッチ対応ノート PC は主ポインタが fine でも指がある。
- 触る端末では入力欄の文字を 16px 未満にしない（iOS がフォーカス時に拡大する）。`field` / `selectTrigger` / `dateGroup` / `body-field` / ホームの検索は、触れるポインタが無いとき（`pointer: fine` かつ `not (any-pointer: coarse)`）だけ詰める。
- 触れる高さ 44px は粗いポインタの基準。`_pointerCoarse` で確保する（タグチップの×、参照の×、メニュー、ダイアログの閉じる、カレンダーの月送り、入力欄）。
- マウスでも 24px を下回らせない（参照の×・候補行・閉じるは `32px`、チップの×とカレンダーの日は `28px`、月送りは `24px`）。
- カレンダーの日は 7列 × 44px が 320px の画面に入らないため、触る端末では 40px（`_pointerCoarse`）。
- ホバーは実ポインタのときだけ（preset の `hover` 条件）。

## 4.5 コンポーネントごとの形

- **MobileHeader**: 見出しの要約。長いタイトルは1行で省略する（全文は本文の見出し・タイトル欄にある）。`minWidth: 0` + ellipsis で、ヘッダーが数行に伸びたり操作を押し出したりしない。
- **ReferenceSection**: 2カラムの右レールに入ったときだけ詰める（枠線なし・行高 auto・11.5px）。判定は viewport ではなくエディタの `@pane/split`（799px の1カラムでは枠線と13px、800px のレールでは枠線なし）。UI パッケージの部品がアプリのコンテナ名 `pane` を前提にする唯一の箇所で、メモエディタ専用。
- **ConfirmDialog / TagEditDialog / TagPicker**: パネルは幅 360px / 最大 100%、背景はセーフエリアの内側。320px で 246〜254px に収まる。
- **Menu / SelectField**: ポップオーバーの幅はトリガー幅（`--trigger-width`）で、React Aria が画面端で反転する。320px で 158px 程度。
- **DiscardBar**: 固定の上バー。`flexWrap: wrap` と `max()` のセーフエリアで、320px では 111px 高さで収まる。
- **メモエディタの右レール**: 2カラムのときは自分の枠で縦スクロールする。`scrollArea` が `overflow: hidden` なので、レールが visible のままだと横向きスマホ（844×390）で参照欄が画面外のまま届かない。
- **TagChip / RaceBadge**: 長い名前は折り返す（`maxWidth: 100%` と `overflowWrap: anywhere`）。チップの×は触る端末で 44px。
- **参照候補・タグピッカーのチップ**: `Button` の `white-space: nowrap` を打ち消し、メモ見出し（長さ無制限）やタグ名（32文字まで）が長くても折り返す。`whiteSpace: normal` + `overflowWrap: anywhere` + `maxWidth: 100%`。
- **BodyField / TitleField**: 入力欄の文字は触る端末で 16px 以上（本文は 16px、マウスで 15px）。本文の最小高は 320/360px で、キーボードで縮んでも内容はスクロールで届く。
- **Markdown**: `pre` は自分の枠の中で横スクロール、リンクとコードは `overflow-wrap: anywhere`。

## 5. 高さ・セーフエリア

- アプリの骨格は `100dvh`。ツールバーが隠れれば伸び、Android でキーボードに合わせてレイアウトが縮めば（`interactive-widget=resizes-content`）下のバーも一緒に上がる。
- 端まで塗る面は `env(safe-area-inset-*)` で逃がす。`viewport-fit=cover` 前提（`__root.tsx`）。
- ダイアログの背景（`ConfirmDialog` / `TagEditDialog` / `TagPicker`）は `max(var(--spacing-xl), env(safe-area-inset-*))` でノッチとホームインジケータの内側に置く。
- 下タブ・保存バー・FAB は `calc(<設計値> + env(safe-area-inset-bottom))`。スキップリンクは top / left に top / left の inset を足す。

## 6. やらないこと

- `@media (max-width: 767.98px)` のような重なる書き方（`width >=` の範囲構文だけ使う）。
- レイアウトの固定幅（`width: 1200px`）。`maxWidth` に `ch` / `rem` を使う。
- 長い URL・コードを折らずに置くこと。`body` は `overflow-wrap: break-word`、`a` / `code` は `anywhere`（320px で横スクロールを作らない）。
- `max-width` + `mx: auto` だけで flex 列の中に置くこと（`w: 100%` を足す。縮んでしまう）。
- 要素自身に `container` を付けて、その要素のスタイルを `@container` で切り替えること（自分はクエリできない。外側の要素に付ける）。
- 幅 0 にならない `container-type: inline-size`。shrink-to-fit の親の中では `flex: 1; min-width: 0` か `width: 100%` を一緒に置く。

## 7. 確認したこと

Storybook（`Components/AppShell` と各ルートの story）で:

- 675px で下タブ、676px でサイドバー（`md` の境目）。676px で上部バーがはみ出さない
- エディタは自分の箱が 799px で1カラム、800px で2カラム（viewport ではなく `pane`）
- メモ詳細カードの余白は列の内容幅（= カード幅）が 480px 未満で `xl` / 20px、480px 以上で `4xl` / 32px（768px の画面は 462px で 16px、800px は 492px で 32px）
- 1920px（メイン 1676px）で、ホームの一覧と上部バー・タグ一覧・タグ詳細・レースの列は `measurePage` の 1440px が左右 118px ずつの余白で中央。メモ詳細は `measurePadded` の 1184px が左右 246px ずつ、設定は `40rem` の 640px が左右 518px ずつで中央
- 1280px（メイン 1036px）以下では上限に当たらず、一覧とメモ詳細はメインの幅いっぱい（1036px）、設定は 640px の中央
- ホーム・タグ・タグ詳細・レース・メモ詳細・設定・サインイン・エディタ・新規メモで、320px / 672px / 1920px に横スクロールなし
- タグ編集ダイアログ 246px、タグピッカー 254px、確認ダイアログ 246px（320px 画面）で収まる
- ダイアログの背景は `env()` 未設定時 16px
- 83 個のコンポーネント story が 320px / 1280px で横スクロールなし
- MobileHeader に 132 文字の切れ目なしタイトルを入れても、1行で省略され操作が押し出されない（320px）
- ReferenceSection はエディタの箱 799px（1カラム）で枠線 1px / 13px、800px（レール）で枠線 0 / 11.5px
- 破棄バーは 320px で 320×111px、横スクロールなし
- タッチ端末エミュレーション（390×844 DPR3 / 820×1180）で `pointer: coarse`・`hover: none`。チップの× 44×44、閉じる 44×44、メニュー 44×44、日セル 40×40、月送り 44×44、入力欄 16px / 44px、select 44px
- 横向きスマホ（844×390、touch）で `_shortTouch` が効き、サイドバーなし・タブバー 60px・エディタの上部バーなし／保存バーあり。右レールは 234px の枠でスクロールし、参照欄が届く
- キーボードでレイアウトが縮んだ想定（390×400）で、タブバー（下 340–400）と保存バー（下 301–400）が画面内に残る
- ライブリサイズ（再読み込みなし）でエディタの箱 799→801px が1カラム→2カラムに切り替わる
- Lighthouse Accessibility: ホーム・メモ詳細・新規メモ・設定・サインイン（mobile 390）とホーム（desktop 1280）で 100
- `pageTitle` は 360/640/1280px で 17.00 / 17.61 / 19px、`pageTitleLarge` は 20.00 / 21.22 / 24px（どちらも最大/最小 ≦ 1.2）
- `pageTop` は 360/676/768/1280px で 16.00 / 21.50 / 23.10 / 32.00px、`pageTopCompact` は 12.00 / 16.12 / 17.32 / 24.00px。676px で段差なし
- 参照候補のボタンに 102 文字の日本語見出しを入れても、320px で折り返して横スクロールなし（高さ 98px、scrollWidth = clientWidth）
- タグピッカーの候補チップに 76 文字の切れ目なしタグ名を入れても 254px のダイアログ内で折り返す（scrollWidth 252 ≦ clientWidth 252）
- 640px（1280px の 200% 拡大相当）と 360px・320px で全ページ横スクロールなし

## 8. 未対応・未検証

- **実機では未確認**（Chrome のデバイスエミュレーションのみ）。iOS Safari は `dvh` を縮めないため、キーボード表示中に下のバーが隠れる（`visualViewport` を読む仕組みはまだ入れていない）。下タブはキーボード表示中も隠れない（Android の縮小レイアウトでは見えたまま）。
- **セーフエリアの実インセット**はこの Chrome では `Emulation.setSafeAreaInsets` が使えず、`env()` を 34 / 47px にした状態を再現できない。`env()` が 0 のときの `max(16px, 0)` = 16px と、宣言がすべて `max()` / `calc()` であることは確認済み。ノッチ・ホームインジケータ上の見た目は実機で要確認。
- スクリーンリーダー（VoiceOver / NVDA）の読み上げは未実施。Lighthouse の Accessibility とアクセシビリティツリーの名前・役割までは確認。
- コンテナの切り替え（エディタの 799/800、カードの 480）とレールのスクロールを守る自動テストはまだない。手動計測のみ。
- ブラウザの 200% / 400% 拡大を実際の倍率で操作しての確認（CSS 上は 320 / 640 CSS px と同じ）。
- 印刷用のスタイル（`@media print`）は持っていない。
