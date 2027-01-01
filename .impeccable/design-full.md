---
name: Turf Notes
description: 競馬についての個人的なメモを書き溜める個人用アプリ。
colors:
  warm-paper: "oklch(95.6% 0.0073 95)"
  paper-surface: "oklch(99.5% 0.0002 95)"
  paper-sunken: "oklch(91.0% 0.0090 95)"
  paper-hover: "oklch(85.1% 0.0090 95)"
  ink: "oklch(20.5% 0.0090 95)"
  ink-secondary: "oklch(34.9% 0.0090 95)"
  ink-tertiary: "oklch(42.2% 0.0090 95)"
  hairline: "oklch(91.0% 0.0090 95)"
  boundary: "oklch(60.0% 0.0090 95)"
  boundary-strong: "oklch(50.7% 0.0090 95)"
  turf-green: "oklch(44.8% 0.1083 151.33)"
  turf-green-hover: "oklch(37.6% 0.0849 151.33)"
  turf-wash: "oklch(94.6% 0.0106 151.33)"
  turf-wash-hover: "oklch(87.5% 0.0461 151.33)"
  turf-border: "oklch(49.7% 0.1160 151.33)"
  on-turf: "oklch(99.5% 0.0002 151.33)"
  brick-red: "oklch(50.0% 0.1823 29.5)"
  brick-red-hover: "oklch(40.9% 0.1411 29.5)"
  brick-wash: "oklch(95.1% 0.0029 29.5)"
  brick-border: "oklch(54.4% 0.1937 29.5)"
  on-brick: "oklch(99.5% 0.0001 29.5)"
  teal-wash: "oklch(95.2% 0.0021 196)"
  teal-ink: "oklch(40.6% 0.0619 196)"
  teal-dot: "oklch(61.8% 0.0793 196)"
  cobalt-wash: "oklch(95.2% 0.0007 264)"
  cobalt-ink: "oklch(40.6% 0.2476 264)"
  cobalt-dot: "oklch(61.8% 0.1542 264)"
  ochre-wash: "oklch(95.2% 0.0011 72)"
  ochre-ink: "oklch(40.6% 0.0779 72)"
  ochre-dot: "oklch(61.8% 0.0998 72)"
  scrim: "oklch(0 0 0 / 0.2)"
typography:
  display:
    fontFamily: "sans-serif"
    fontSize: "clamp(1.1875rem, 1.0652rem + 0.5435vw, 1.5rem)"
    fontWeight: 700
    lineHeight: 1.375
    letterSpacing: "0.05em"
  subhead:
    fontFamily: "sans-serif"
    fontSize: "clamp(1rem, 0.9511rem + 0.2174vw, 1.125rem)"
    fontWeight: 700
    lineHeight: 1.375
    letterSpacing: "0.05em"
  prose:
    fontFamily: "sans-serif"
    fontSize: "clamp(0.9375rem, 0.913rem + 0.1087vw, 1rem)"
    fontWeight: 400
    lineHeight: 2
    letterSpacing: "0.02em"
  ui:
    fontFamily: "sans-serif"
    fontSize: "clamp(0.8125rem, 0.788rem + 0.1087vw, 0.875rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  meta:
    fontFamily: "sans-serif"
    fontSize: "clamp(0.75rem, 0.7255rem + 0.1087vw, 0.8125rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "sans-serif"
    fontSize: "clamp(0.75rem, 0.7255rem + 0.1087vw, 0.8125rem)"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "0.02em"
rounded:
  xs: "4px"
  sm: "8px"
  md: "12px"
  pill: "999px"
spacing:
  page: "clamp(1rem, 4vw, 2rem)"
  hair: "0.125rem"
  xs: "0.25rem"
  sm: "0.375rem"
  md: "0.5rem"
  lg: "0.75rem"
  xl: "1rem"
  2xl: "1.25rem"
  3xl: "1.5rem"
  4xl: "2rem"
  5xl: "3rem"
components:
  button-primary:
    backgroundColor: "{colors.turf-green}"
    textColor: "{colors.on-turf}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.turf-green-hover}"
  button-primary-disabled:
    backgroundColor: "{colors.paper-hover}"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "44px"
  button-outline-hover:
    backgroundColor: "{colors.paper-hover}"
  button-subtle:
    backgroundColor: "{colors.turf-wash}"
    textColor: "{colors.turf-green}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
    height: "44px"
  button-ghost:
    textColor: "{colors.ink-secondary}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "44px"
  button-danger-solid:
    backgroundColor: "{colors.brick-red}"
    textColor: "{colors.on-brick}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "44px"
  field:
    backgroundColor: "{colors.paper-sunken}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "44px"
  chip-horse:
    backgroundColor: "{colors.teal-wash}"
    textColor: "{colors.teal-ink}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  chip-person:
    backgroundColor: "{colors.cobalt-wash}"
    textColor: "{colors.cobalt-ink}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  chip-theme:
    backgroundColor: "{colors.ochre-wash}"
    textColor: "{colors.ochre-ink}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  race-badge:
    backgroundColor: "{colors.turf-wash}"
    textColor: "{colors.turf-green}"
    typography: "{typography.meta}"
    rounded: "{rounded.pill}"
    padding: "4px 8px"
  memo-card:
    backgroundColor: "{colors.paper-surface}"
    typography: "{typography.prose}"
    rounded: "{rounded.md}"
    padding: "16px 20px"
  dialog-panel:
    backgroundColor: "{colors.paper-surface}"
    rounded: "{rounded.md}"
    padding: "20px"
  nav-item:
    textColor: "{colors.ink-secondary}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "8px 8px"
    height: "36px"
  nav-item-current:
    backgroundColor: "{colors.turf-wash}"
    textColor: "{colors.turf-green}"
  search-trigger:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.ink-tertiary}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "44px"
  segmented:
    backgroundColor: "{colors.paper-sunken}"
    rounded: "{rounded.sm}"
    padding: "2px"
  segmented-selected:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.turf-green}"
    typography: "{typography.ui}"
    rounded: "{rounded.xs}"
  menu-item:
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "36px"
---

# Design System: Turf Notes

## Overview

**Creative North Star: "The Field Notebook"**

競馬場のスタンドや移動中に膝の上で開く、書き込み済みのノート。クリーム色の紙に深緑のインクで観察を綴り、後日 PC で長い考察を読み返す。UI はその紙とインクの質感だけを基準にし、装飾で主張しない。

無彩色の紙面に深緑を1色だけ使う。深緑は操作と現在地を示すために限って使い、タグの種類は淡い面の色とアイコンで補助的に区別する。事実データも統計もないので、ダッシュボードの格子やグラフの配色は持ち込まない。中心は常にユーザーが書いたテキストである。

これは自分 1 人が予想の前に素早く書き、素早く引き出すための道具でもある。静けさを保ちながら、触れる対象は 44px を下回らず、フォーカスリングは常に 2px の深緑で見える。書き始めの摩擦を下げることは、見た目の平穏と同じだけ優先される。

デザイントークンとその値は `@turf-notes/panda-preset` で一元管理する（色の定義元は `packages/panda-preset/src/palette.ts`、色の規則は ADR-0008）。余白の段と刻みの規則は `docs/adr/0009-spacing-scale.md` にある。色は OKLCH の 6 本のランプ（`sand` / `accent` / `danger` / `horse` / `person` / `theme`）から意味トークン（`bgPage` など）を選ぶ三段構成である。ライトとダークは同じランプの別の段を指す。

**Key Characteristics:**

- 無彩色の暖かい紙と深緑 1 色。彩度はタグ 3 種と danger にだけ許す
- フラット寄り。窪みは `inset` 影、浮きは `xs` / `sm` / `md` の浅い 2〜3 層の影と `bgPage` / `bgSurface` / `bgSunken` の明度差で示す
- 角丸は 4 段（文字の内側 4px、操作と行 8px、容器と浮く面 12px、押せない丸 999px）
- 文字はシステムの sans-serif。下限を 12px にした流体の 5 段
- タッチ端末は 44px の触れる高さを守り、実際のポインタのときだけ詰める
- モーションは 300ms 未満が既定、入場とモーダルだけ 400ms まで

## Colors

配色の中心は無彩色の紙と深緑 1 色である。意味のある色は操作（`accent`）、取り返しのつかない操作（`danger`）、タグの種類（`horse` / `person` / `theme`）だけに限る。フロントマターの値はライトの役割が指す段である。ダークでは同じランプの深い段へ役割を差し替える（例: `bgPage` は `sand.10` ↔ `sand.120`）。

### Primary: Deep Turf Green

- **Deep Turf Green** (`oklch(44.8% 0.1083 151.33)`, accent.70): ブランド色 `#166534` にピン留めした段。塗りボタン（`accentSolid`）、現在地の文字（`accentText`）、フォーカスリング（`focusRing`）に使う。
- **Deep Turf Green Hover** (`oklch(37.6% 0.0849 151.33)`, accent.80): 塗りボタンの hover。`accentSubtleHover` と `accentBorder` も同じランプの隣の段から取る。
- **Turf Wash** (`oklch(94.6% 0.0106 151.33)`, accent.10): 現在地の面、`subtle` ボタン、レースバッジ、サインインの補助導線。hover は `accentSubtleHover`（accent.20）。
- **On Turf** (`oklch(99.5% 0.0002 151.33)`, accent.0): 深緑の塗りの上に載せる文字。ダークでは accent.100 の暗い文字に反転する。

### Neutral: Warm Paper

- **Warm Paper** (`oklch(95.6% 0.0073 95)`, sand.10): ページの地 `bgPage`。色相 95 のクリームで、モックアップから決まった値。
- **Paper Surface** (`oklch(99.5% 0.0002 95)`, sand.0): カード、サイドバー、ダイアログの面 `bgSurface`。
- **Paper Sunken** (`oklch(91.0% 0.0090 95)`, sand.20): 沈んだ面 `bgSunken`（コード、プレースホルダー、入力欄、セグメントの帯の地、件数バッジ）。
- **Paper Hover** (`oklch(85.1% 0.0090 95)`, sand.30): hover の面 `bgHover` と無効時の塗り `bgDisabled`。
- **Ink** (`oklch(20.5% 0.0090 95)`, sand.120): 本文の主文字 `textPrimary`。
- **Ink Secondary** (`oklch(34.9% 0.0090 95)`, sand.90): 補助文字と ghost ボタンの文字 `textSecondary`。
- **Ink Tertiary** (`oklch(42.2% 0.0090 95)`, sand.80): メタ情報・プレースホルダー・ヒント `textTertiary`。
- **Hairline** (`oklch(91.0% 0.0090 95)`, sand.20): 装飾の区切り線とカードの縁 `borderSubtle`。1.3:1 前後しかないので操作部品の縁には使わない。
- **Boundary** (`oklch(60.0% 0.0090 95)`, sand.60): 入力欄・outline ボタンの縁 `borderDefault`。面に対して 3.89:1 を満たす。
- **Boundary Strong** (`oklch(50.7% 0.0090 95)`, sand.70): outline ボタン hover の縁 `borderStrong`。
- **Scrim** (`oklch(0 0 0 / 0.2)`): モーダルの幕 `bgOverlay`。ダークは `oklch(0 0 0 / 0.45)`。

### Semantic: Brick Red

- **Brick Red** (`oklch(50.0% 0.1823 29.5)`, danger.70): 削除など取り返しのつかない確定の塗り `dangerSolid`（旧 `#b42318`）。
- **Brick Red Hover** (`oklch(40.9% 0.1411 29.5)`, danger.80): `dangerSolidHover` とエラー文字 `dangerText`。
- **Brick Wash** (`oklch(95.1% 0.0029 29.5)`, danger.10): エラーの箱の地 `dangerSubtle` とエラー中の入力欄の地。
- **Brick Border** (`oklch(54.4% 0.1937 29.5)`, danger.60): エラー欄の枠 `dangerBorder` とエラーバナーの縁。
- **On Brick** (`oklch(99.5% 0.0001 29.5)`, danger.0): 赤の塗りの上に載せる文字。

### Tag Accents: Teal / Cobalt / Amber Ochre

種類ごとに淡い面＋濃い文字＋ドットの 3 役割を 1 本のランプから取る。文字ラベルとアイコンが常に併記される前提で、色は補助に留める。

- **Deep Teal** (horse, H=196): `teal-wash` = horse.0 `oklch(95.2% 0.0021 196)`、`teal-ink` = horse.30 `oklch(40.6% 0.0619 196)`、`teal-dot` = horse.20 `oklch(61.8% 0.0793 196)`。
- **Cobalt** (person, H=264): `cobalt-wash` = person.0 `oklch(95.2% 0.0007 264)`、`cobalt-ink` = person.30 `oklch(40.6% 0.2476 264)`、`cobalt-dot` = person.20 `oklch(61.8% 0.1542 264)`。
- **Amber Ochre** (theme, H=72): `ochre-wash` = theme.0 `oklch(95.2% 0.0011 72)`、`ochre-ink` = theme.30 `oklch(40.6% 0.0779 72)`、`ochre-dot` = theme.20 `oklch(61.8% 0.0998 72)`。

### Named Rules

**The One Accent Rule.** 深緑（accent ランプ）は操作、現在地、フォーカスにだけ使う。深緑以外の色相をブランドの強調に足さない。タグの色はドメインの種類を示すためだけに使い、装飾には使わない。

**The Shared Ramp Rule.** 色の値は 6 本のランプに 1 か所だけ書き、ライトとダークは意味トークンが指す段を差し替えるだけにする。テーマごとに別の色を定義しない。プリミティブをコンポーネントから直接参照せず、必ず意味トークン（`bgSurface` / `textPrimary` など）を通す。

**The Border Role Rule.** `borderSubtle`（sand.20、1.3:1 前後）はカードの縁と区切り線にだけ使う。入力欄・ボタン・選択肢など操作部品の縁は 3:1 を満たす `borderDefault`（sand.60）を使う。カードとポップオーバーの境界は影が担うので `borderSubtle` のままでよい。

## Typography

**Display / Body / Label Fonts:** システムの `sans-serif` のみ（同梱書体を持たない）。和文は長文の読みやすさを優先し、地の文は字間 `0.02em`・行間 `loose`（2）、見出しは字間 `0.05em`・行間 `snug`（1.375）にする。アイコンは `lucide-react` の線幅を `1.7` に統一する。

### Hierarchy

文字サイズは 360px → 1280px で動く流体の 5 段（`tokens.fontSizes`）。段どうしの差は最低 1px、0.5px 刻みは作らない。最小の段は 12px を下回らない。root の font-size は流体にしない（余白の rem 段が崩れるため）。

- **Display** (`clamp(1.1875rem, 1.0652rem + 0.5435vw, 1.5rem)`、太さ bold、行間 snug、字間 0.05em): ページ見出し（h1）とメモの題名。`textStyle: heading`。
- **Subhead** (`clamp(1rem, 0.9511rem + 0.2174vw, 1.125rem)`、太さ bold): ダイアログとモバイルヘッダーの見出し、検索欄の入力文字（16–18px）。
- **Prose** (`clamp(0.9375rem, 0.913rem + 0.1087vw, 1rem)`、太さ normal、行間 2、字間 0.02em): 本文・Markdown・カードの見出し。`textStyle: body`。
- **UI** (`clamp(0.8125rem, 0.788rem + 0.1087vw, 0.875rem)`、太さ normal): ボタン・ナビ・メニュー・リスト項目。
- **Meta** (`clamp(0.75rem, 0.7255rem + 0.1087vw, 0.8125rem)`): メタ情報・補助ラベル・タブ・チップ・カレンダーの曜日。
- **Label** (meta 段、太さ bold、字間 0.02em): エディタ右レールのセクション見出し（`label`）とグループ見出し。

### Named Rules

**The Readable Floor Rule.** 文字サイズは 12px を下限にする（`meta` の最小側が `0.75rem`）。0.5px 刻みの段を作らない。入力欄は iOS の自動ズームを避けるため、モバイルでは `1rem`（16px）を保ち、`md` 以上では `ui` 段を使う。

## Layout

- **シェル**: 高さ `100dvh`、`main` は `overflow: auto` と `containerType: inline-size`。2 カラム（サイドバー）は `(min-width: 48rem) and (min-height: 32.5rem)` = 768px × 520px のときに出す（条件の定義元は `packages/panda-preset/src/sidebar.ts`）。横向きスマホでは幅が広くても高さが足りないので、上部バーのレイアウトを使う。
- **サイドバー**: 幅 `clamp(14rem, 18vi, 17rem)`、`bgSurface`、右端 1px の `borderSubtle`。上部（ブランド・新規メモ・検索）と下端のユーザー行は固定し、ナビと最近のタグだけをスクロールさせる（`scrollbar-gutter: stable`、`scrollbar-width: thin`）。
- **モバイル上部バー（`MobileHeader`）**: 最小高さ 54px、`px` / `py: sm`、`bgSurface` + 下端 1px `borderSubtle`。ブランドは `BrandMark` 24px + `ui` 段 bold の「Turf Notes」（幅が足りなければ省略）、左に `leading`、右に `trailing` のスロットを画面が渡す。`_sidebar` のとき `display: none`。safe-area 上の帯は `AppShell` が `bgSurface` で塗る。モバイルのドロワーは幅 `min(304px, 86vi)`、`relaxed`（350ms）で入り `slow`（400ms）で退場する。
- **版面の幅**: ホーム・タグ詳細・レース = `maxW: 5xl`（64rem）、タグ一覧 = 45rem、設定 = 40rem、メモ詳細 = 46rem（和文で 38 字の行長）、エディタ = 46rem（コンテナ 56rem 以上で 72rem の 2 カラム、右レール `clamp(17rem, 20cqi, 18.5rem)`）。サインインのカードは最大 400px、確認ダイアログ 360px、タグ追加 440px、検索パネルは `maxW: 60vi`（md 以上）。
- **余白の段**: `page` = `clamp(1rem, 4vw, 2rem)` を画面の左右余白に使い、その内側は `hair`（2px）・`xs`（4px）・`sm`（6px）・`md`（8px）・`lg`（12px）・`xl`（16px）・`2xl`（20px）・`3xl`（24px）・`4xl`（32px）・`5xl`（48px）。8px 以下は 2px 刻み、12px 以上は 4px 刻み（ADR-0009）。1px の境界・光学調整と `env(safe-area-inset-*)` の合成値は段にせず呼び出し側で書く。
- **触れる大きさ**: `pointer: coarse` では最小 44px（`_pointerCoarse`）、`pointer: fine` かつ 768px 以上では行・タブ・ボタンを 28–36px まで詰める。ボタンの `size="lg"` は 48px。
- **ヘッダーと固定バー**: 上部バーと編集の保存バーは `sticky` でフローに載せ、本文を押し下げる（fixed で重ねない）。`main` は `scrollPaddingTop: 4rem` / `scrollPaddingBottom: 7rem` でフォーカスを隠さない。

### Named Rules

**The Page Margin Rule.** 画面の左右余白は `page`（`clamp(1rem, 4vw, 2rem)`）に一本化する。画面ごとに固定の左右パディングを足さず、内側の要素は `xl` 以上の段で組む。

**The Touch Floor Rule.** 指で触る端末では、操作対象とナビ行の高さを 44px 未満にしない。`pointer: fine` のときだけ 36px や 28px に詰める。`_pointerCoarse` は上書き用に残す。

## Elevation & Depth

面の階層は、明度差（tonal step）を土台にし、浮く高さは shadow の段で表す。分離の主役を強い border ではなく Elevation に置くが、影を厚く重ねるのではなく SaaS らしく浅く保つ。段階は `inset` / `none` / `xs` / `sm` / `md` の 5 つだけで、preset の `semanticTokens.shadows` に定義する（`none` はトークンにせず `boxShadow: "none"` で扱う）。`inset` は「窪み」の段であり、落とす影（`xs` / `sm` / `md`）は光源を真上（`x = 0`）に揃えた 2〜3 層のレイヤリングで組む。影色は sand の色相（H = 95）に寄せた暗色（ライト `oklch(26% 0.014 95)`、ダーク `oklch(6% 0.006 95)`）を使い、純黒の `rgb(0 0 0)` やコンポーネント内の直書き影色を使わない。

**Shadow Vocabulary**

- `inset`（内影・窪み）: `bgSunken` の面と組み合わせて使う。ライト `inset 0 1px 2px oklch(26% 0.014 95 / 0.08), inset 0 1px 1px oklch(26% 0.014 95 / 0.06)`（ダーク `inset 0 1px 2px oklch(6% 0.006 95 / 0.35)`）。用途は入力欄（Text / Select / Date / 本文 textarea）、セグメントの帯（トラック）、outline ボタンの押下状態。Comeau の落とす影の層構造を内側へ転用したもので、外側へ広がる光沢（ベベルハイライト）は持たない。
- `none`（影なし）: 地（`bgPage`）、サイドバー、エディタ右レール、通常時のパネル、ボタン全般（solid / outline / subtle / ghost）、チップ、バッジ、ブランドマーク。サイドバーと地の分離は 1px `borderSubtle` と `bgSurface` / `bgPage` の明度差で行う。
- `xs`（低い浮き）: ライト `0 1px 1px oklch(26% 0.014 95 / 0.05), 0 2px 4px oklch(26% 0.014 95 / 0.04)`（ダーク `0 1px 1px oklch(6% 0.006 95 / 0.35), 0 2px 4px oklch(6% 0.006 95 / 0.3)`）。用途は静止カード（メモ行、メモ詳細・編集の紙、設定セクション、タグループ）、スクロールに追従する sticky ヘッダー（モバイル上部バー・エディタ上部バー）と `DiscardBar`。エディタのモバイル保存バーは下端 sticky で下向き影がスクロール容器の下端にクリップされるため `none` のまま（上向き影はトークンを持たない）。
- `sm`（中程度の浮き）: ライト `0 1px 2px oklch(26% 0.014 95 / 0.045), 0 3px 6px oklch(26% 0.014 95 / 0.04), 0 6px 12px oklch(26% 0.014 95 / 0.035)`（ダーク `0 1px 2px oklch(6% 0.006 95 / 0.4), 0 3px 6px oklch(6% 0.006 95 / 0.32), 0 6px 12px oklch(6% 0.006 95 / 0.28)`）。用途はメニュー、セレクト／カレンダーのポップオーバー、ツールチップ、**検索モーダル**、フォーカス時のスキップリンク。
- `md`（最も高い浮き）: ライト `0 1px 2px oklch(26% 0.014 95 / 0.04), 0 4px 8px oklch(26% 0.014 95 / 0.035), 0 10px 20px oklch(26% 0.014 95 / 0.03)`（ダーク `0 1px 2px oklch(6% 0.006 95 / 0.45), 0 4px 8px oklch(6% 0.006 95 / 0.38), 0 10px 20px oklch(6% 0.006 95 / 0.32)`）。用途は確認・タグ編集・タグ追加のダイアログ、モバイルのドロワー。

**Named Rules**

**The Elevation First Rule.** 面と面の分け方は、静止面では `bgPage` / `bgSurface` / `bgSunken` の明度差と `xs` 以下の柔らかい影を基本にし、静止面の縁の 1px `borderSubtle` は補助（hairline）に留める。サイドバーや右レールのような地に並ぶ帯には影を付けず `none` とする。ダークでは影が見えにくいため、`bgSurface` より暗い `bgSunken`（入力・トラック）や `bgPage` との明度差を主役にする。操作部品（入力・ボタン・セレクト）の 1px `borderDefault`（3:1 以上）は a11y のために残し、操作部品の border を `borderSubtle` に下げない。

## Shapes

角丸は用途の階層で決める。値の順序がそのまま階層の順序になる（文字の内側 < 操作と行 < 容器と浮く面）。外側の角丸は内側の角丸＋余白に揃え（セグメントの帯 8px、区画 4px、余白 `hair` 2px）、段に無い値になるなら最も近い下を使う。

- **4px**: コード、Kbd のキーとショートカット、日付セグメント、カレンダーの月送りとセル、セグメントの区画。
- **8px**: ボタン全般（`ghost` / `icon` を含む）、入力欄とセレクト・日付グループ、ナビ行、メニュー項目、一覧の行、候補チップ、閉じるボタン、タグ追加トリガー、検索トリガー、ブランドマーク、本文欄、Markdown の `pre`、エラーバナー。
- **12px**: カード（メモ一覧の行、メモ詳細、メモ編集の紙、タグ一覧、設定のセクション）と浮く面（ポップオーバー、カレンダー、メニュー面、検索パネル、各ダイアログ、サインイン）。浮きの差は角丸ではなく影（`xs` / `sm` / `md`）が担う。辺に接する帯（サイドバー、上部バー、破棄バー、モバイルの保存バー、右レール、モバイルのドロワー）は面を置くが角丸を持たない。
- **999px**: タグチップ、レースバッジ、件数バッジ、アバター、ダイアログのアイコン枠、ドット（6px の円）。押せるものには使わない。

線は 1px が既定。フォーカスリングは `2px solid` の `focusRing`（accent.70 / ダーク accent.40）を `outlineOffset: 2px`（内側に載せるときは `-2px`、1px の `accentBorder` を持つカードの上では border と融合しないようその内側へ 1px の余白を置く `-4px`）で描き、塗りの上では `focusRingOnSolid`（accent.0 / accent.100）に差し替える。押下時は `transform: scale(0.97)` で縮める。アイコンの線幅は 1.7。

### Named Rules

**The Nested Radius Rule.** 器の中に部品を入れるときは、外側の角丸から余白を引いた値に内側を合わせる（例: セグメントの帯 8px、区画 4px、余白 `hair` 2px）。段は 4px / 8px / 12px / 999px の 4 つだけで、新しい値を足すときは ADR-0010 を書き換える。

## Components

### Buttons

落ち着いた塗りと枠で、押せる場所が一目で分かる見た目にする。`buttonClass`（`cva`）が定義元で、リンク（新規メモ）にも同じ見た目を付ける。

- 角丸は全 variant・全 size で 8px（`base` が 1 箇所で持つ）。`inline-flex`、中央揃え（`safe center`）、`white-space: nowrap`、アイコンの `flex-shrink: 0`。
- サイズは `md` が文字 `ui`・余白 `8px 16px`・最小高 44px、`sm` が `6px 12px`、`lg` が文字 `prose`・`12px 16px`・最小高 48px。`pointer: fine` かつ 768px 以上では `minH: auto`。アイコン専用の `icon` は 44px 四方・余白 0・角丸 8px で、モバイルヘッダーの `leading` / `trailing`、ドロワーの閉じるボタン、トップの新規メモに使う。
- `primary` は `accentSolid` 地 + `accentOnSolid` 文字で影なし（`none`）、hover が `accentSolidHover`（`solid` の押下は `accentSolidHover` + `scale(0.97)`）。`outline` が `bgSurface` 地 + 1px `borderDefault` + `textPrimary`（明示なし）、hover が `bgHover` + `borderStrong`、押下（`data-pressed`）が `bgSunken` + `inset` 影（試作・オーナー判定待ち）。`subtle` が `accentSubtle` 地 + `accentText` 文字、hover が `accentSubtleHover`。`ghost` が透明地 + `textSecondary`、hover が `bgHover` + `textPrimary`。`danger` が透明地 + `dangerText`、hover が `dangerSubtle`。`dangerSolid` が `dangerSolid` 地 + `dangerOnSolid` 文字、hover が `dangerSolidHover`。
- 無効時は透明度で薄めず、variant ごとの灰色（`bgDisabled` / `bgSurface` / `textTertiary`）へ寄せてコントラストを保つ。pending は spinner（`LoaderCircle` 14px）と `aria-label` の差し替え、focus は 2px `focusRing` offset 2px、press は `scale(0.97)`。遷移は `faster`（110ms）・`standard` easing。

### Fields（Text / Select / Date / Textarea）

入力欄は窪んだ面（`bgSunken` + `inset` 影）として置く。ラベルとヒントは `meta` 段、エラーは `dangerText`。

- 角丸は 8px、枠は 1px の `borderDefault`、地は `bgSunken`・`inset` 影、幅は `w: 100%`。本文欄（textarea）も地 `bgSunken`・`inset` 影で、角丸 8px・`minHeight` 320/360px・余白 `xl`。
- 余白は `py: md`（8px）・`px: lg`（12px）、最小高は 44px（md 以上は自動、`pointer: coarse` では 44px を維持）。モバイルの文字サイズは `1rem`、md 以上では `ui`。
- エラー時は地を `dangerSubtle`・枠を `dangerBorder` にし、欄の下に `meta` の `dangerText` を出す。focus 時は枠を `accentBorder` にし、`focusVisible` で 2px `focusRing` offset 1px。セレクトのポップオーバーは角丸 12px・`sm` 影・`p: xs`、項目は角丸 8px・最小高 36/44px、選択は `accentText` + bold。
- **日付**: `dateGroup` は角丸 8px・`borderDefault`・最小高 44px、カレンダーは角丸 12px・`sm` 影・セル 28px・選択セルは `accentSolid` 地 + `accentOnSolid` 文字（フォーカスリングは `focusRingOnSolid`）。

### Tags & Race Badge（signature）

タグの種類は色だけに頼らず面・アイコン・読み上げで示す。チップは一覧・詳細・エディタで同じ形を使う。

- **TagChip**: 完全なピル（999px）、`meta` 段 bold、`gap: sm`、余白 `px: md` / `py: xs`。色は種類ごとに `horseSubtle` + `horseText`、`personSubtle` + `personText`、`themeSubtle` + `themeText`。先頭に `TagKindIcon`（ChessKnight / User / Hash、14px、線幅 1.7）と読み上げ用の種類名を添える。外すボタンは 24px 角・`textTertiary`・`ml: 1px`。候補チップは `bgSunken` 地 + 1px `borderDefault`、最小高 32/44px、hover で `accentSubtle` / `accentBorder`。
- **RaceBadge**: ピル、`accentSubtle` 地 + 1px `accentBorder` + `accentText` 文字、`meta` 段 bold、`tabular-nums`、余白 `px: md` / `py: xs`。フォーカス中の候補（`accentSubtle` 地）でも形が消えないよう hairline を持つ。リンクとして振る舞う場合は `RaceBadgeLink` が同じ見た目に遷移を足す。
- **タグ追加トリガー**: 透明地 + 1px `accentBorder` + `accentText`、角丸 8px、`flex-basis: 100%`、最小高 44/36px。タグ自身と見分けが付くように塗らない。

### Cards & Memo List

一覧は日付ごとにまとめ、控えめなカードを並べる（Apple メモの一覧と同型）。

- **MemoRowCard**: `bgSurface`、1px `borderSubtle`、角丸 12px、`xs` 影、余白 `py: xl`（16px）/ `px: xl`（モバイル）〜`2xl`（md 以上）。hover で `accentBorder` へ変わり、`boxShadow` は `xs` のまま（#250 の形の変化）。リンクの外周に角丸 12px のフォーカスリング 2px offset 2px。
- 題名は `prose` 段 + `textStyle: heading`、2 行クランプ（md 以上は 1 行省略）、`textWrap: pretty`。抜粋は `ui` の `textSecondary` を 2 行クランプ。メタ行は `RaceBadge` + `TagChip` + 参照数（`Link2` 12px）。右端のフッター（`mt: lg`）に投稿・更新を `meta` の `textTertiary`・`tabular-nums` で置き、アイコンは `Send`（投稿）12px / `History`（更新）12px。更新は編集済みの行のみ、表示上（分まで）投稿と同じなら出さない。投稿と別日なら月日（ゼロ埋めなし）を付け、年をまたぐときは年も付ける。検索結果など日付グループ見出しの無い文脈では両方に月日を付ける。
- **日付グループ**: 見出しは `prose` 段 bold・`textSecondary` アイコン（`CalendarDays` 15px）・右端に `meta` の件数。グループ上方余白は `3xl`（24px）、先頭だけ `md`。
- **メモ詳細・編集の日時**: 詳細カード下部右寄せと編集右列下部に「投稿」「更新」を `meta` 段 `textTertiary`・`tabular-nums`・アイコン 12px（`Send` / `History`）で出す。日時は `2026/11/2 18:24`（JST、秒なし）。更新は編集済みで、表示時刻（分まで）が投稿と異なるときだけ出す。
- 設定セクションとメモ詳細カードは角丸 12px・余白 `p: xl`〜`3xl`（設定）／`py: 2xl`〜`4xl` + `px: xl`〜`4xl`（メモ詳細）。メモ編集の本文列も同じ 12px の紙で、右のレールは辺に接する付属パネルなので角丸を持たない。タグ一覧のカードは角丸 12px・`overflow: hidden`。

### Navigation

左の列は画面全体のナビゲーションを担う。現在地の面だけが行の間を移動する。

- **Sidebar**: `bgSurface` + 右端 1px `borderSubtle`、余白 `xl`。ブランド行は `BrandMark` 26px + `ui` 段 bold の「Turf Notes」とする。その下に全幅の `primary` ボタン（新規メモ）と検索トリガー（`bgSurface` + 1px `borderDefault`、角丸 8px、最小高 36/44px、右端に `Kbd`）を置き、スクロール域にメイン nav と最近のタグを入れる。
- **Nav item**: 角丸 8px、`ui` 段、`textSecondary`、`gap: md`、`px: md`、`minH: 36px`（タグ行は 28px、`pointer: coarse` は 44px）。hover で `bgHover` + `textPrimary`。現在地は `accentText` + bold で、面は一覧の `::before` 1 枚が anchor positioning で移動する（`moderate` 240ms / タグ一覧は `brisk` 190ms）。未対応ブラウザでは行の地を `accentSubtle` に塗る。強制カラーモードでは面を `CanvasText` の 1px 枠に置き換える。
- **CountBadge**: ピル、`bgSunken` 地 + `textTertiary`、`meta` 段、`py: hair` / `px: sm`、右端寄せ（`ms: auto`）。現在地の行では `accentSolid` 地 + `accentOnSolid` 文字になる。
- **MobileNav**: 上部バーは `MobileHeader` を共有し、左にメニュー、右に検索と新規メモを置く。ドロワーは `bgSurface` + 右端 1px `borderSubtle`、`md` 影、幅 `min(304px, 86vi)`、`relaxed`（350ms）で入場・`slow`（400ms）で退場、幕は `bgOverlay`。ドロワーのブランド行は `BrandMark` 24px + `gap: sm`、閉じるボタンは 44px 角・ghost。

### Search Modal（signature）

コマンドパレット型の検索。画面の上寄りに置き、背景と候補の両方を動かさない。

- **パネル**: `bgSurface`、1px `borderSubtle`、角丸 12px、`sm` 影、`h: 100%`、`maxW: 60vi`（md 以上）、入場 `moderate`（240ms）・退場 `faster`（110ms）で `enter` / `exit` keyframe。幕は `bgOverlay` + セーフエリア込みの余白。
- **検索行**: 下端 1px `borderSubtle`、余白 `px: xl` / `py: lg`。入力欄は `bgSunken` 地 + `inset` 影 + 角丸 8px + 1px `borderDefault`、高さ 52px、文字 `subhead`（16–18px）、`focusWithin` で `accentBorder` の 1px と 2px `focusRing` offset 1px。閉じるボタンは 52px 角の ghost。
- **検索トリガー（SearchTrigger）**: `bgSurface` + 1px `borderDefault`、角丸 8px、最小高 36/44px、`textTertiary` の文字と `Search` アイコン、hover で `accentBorder` + `textSecondary`。ショートカット `Mod+K` を `Kbd` で添える。
- idle / loading / results / more / error を `role="status"` / `role="alert"` の live region で告知する。状態のアイコン円は `none`（影なし）。候補行は `MemoRowCard` そのまま（高さは内容依存、推定 132px）、フォーカスで `accentSubtle` と `accentBorder`、キーボード時はカードの内側に 2px `focusRing`（offset -4px、1px の `accentBorder` と融合しない位置）のリング、フッターは `meta` 段。

### Dialogs

確認・タグ編集・タグ追加の 3 種。どれも中央に置き、背景は `bgOverlay`。

- 幕は `position: fixed; inset: 0; zIndex: 30`、`overflowY: auto`、余白 `xl`。パネルは `bgSurface` + 1px `borderSubtle` + `md` 影。確認とタグ編集は角丸 12px・幅 360px・余白 `2xl`。タグ追加は角丸 12px・幅 `min(440px, calc(100vi - 32px))`・余白 `xl`・最大高 `80dvh`。
- **見出し**: `subhead` 段 bold + `heading` スタイル。左に 36px 円のアイコン枠（`accentSubtle` + `accentText`、danger は `dangerSubtle` + `dangerText`）、右に閉じるボタン（32/44px、角丸 8px、hover `accentSubtle`）。
- **アクション**: 右寄せで `gap: md`。確認ダイアログはキャンセル（outline）を先頭に置き、安全側（キャンセル）に初期フォーカスを当てる。確定は `primary` または `dangerSolid`（ゴミ箱アイコン 14px）。送信中は閉じない。
- **遷移**: 入場 `moderate`（240ms）の `enter`、退場 `faster`（110ms）の `exit`。`data-entering` / `data-exiting` に付ける。

### Segmented Control

3 択程度の排他選択を横並びの帯で選ぶ。`role="radio"`。

- **帯**: `bgSunken` + `inset` 影、角丸 8px、`p: hair`（2px）、`gap: hair`。幅はモバイルで 100%、md 以上で内容幅。
- **区画**: 角丸 4px、`ui` 段、`minH: 36px`（モバイル・coarse は 44px）、未選択は `textSecondary` の 400。選択中はトレイの上に浮く `bgSurface` のつまみ（`xs` 影）+ `accentText` bold（色だけでなく太さでも示す）。hover は `bgHover`、focus は内側に 2px `focusRing` offset -2px、press は `scale(0.97)`、遷移は `faster`。

### Feedback（Empty State / Error）

- **EmptyState**: 中央揃え、`textSecondary` の `ui` 段（行間 loose）、余白 `px: xl` / `py: 5xl`（48px）。上に 56px 円のアイコン枠（`bgSurface` + `borderSubtle` + 影なし（`none`）+ `textTertiary`）、下に中央寄せの導線（`mt: xl`）。
- **ErrorBanner**: `dangerSubtle` 地 + 1px `dangerBorder` + `dangerText`、角丸 8px、`meta` 段、`gap: md`、`px: lg` / `py: md`、先頭に `CircleAlert` 14px。余白は呼び出し側で足す。
- **InlineError**: `dangerText` の `meta` 段 1 行。`id` を渡すときは `<p>`、それ以外は `<output>`（`role="status"`）。
- **Kbd**: `bgPage` 地 + 1px `borderSubtle`、角丸 4px、`meta` 段、`px: xs` / `py: hair`。`pointer: coarse` では shortcut を出さない。
- **Markdown**: 本文は `prose` 段 + `body` スタイル。見出しは bold・行間 1.5、コードは `bgSunken` + 角丸 4px、`pre` は `bgSunken` + 角丸 8px + `padding: 12px`、引用は左に 3px `borderSubtle` + `textTertiary`、リンクは `accentText` + 下線（offset 2px）。

## Do's and Don'ts

### Do:

- **Do** use `accent` only for actions, current location, and focus; keep surfaces neutral (`bgPage` / `bgSurface` / `bgSunken`).
- **Do** use `borderDefault` (3.89:1) for interactive edges (inputs, buttons, triggers) and reserve 1px `borderSubtle` as a quiet hairline for static surfaces and dividers.
- **Do** use the spacing scale (`hair` 2px through `5xl` 48px, `page` for screen edges) and keep 1px boundaries as literal px.
- **Do** use the type scale (`meta` 12–13px, `ui` 13–14px, `prose` 15–16px, `subhead` 16–18px, `display` 19–24px) and never go below 12px.
- **Do** keep touch targets at least 44px on coarse pointers (`_pointerCoarse`) and shrink to 36px or 28px only on fine pointers.
- **Do** show tag kind with the kind icon and an accessible label in addition to color, and prefix tag color with a surface wash (`horseSubtle` etc.).
- **Do** give dialogs `bgOverlay` and `md` shadow (search modal uses `sm` shadow, drawers use `md` shadow), radius 12px (`md`, 360px wide), and initial focus on the safe action.
- **Do** show hover states with shape (underline, stronger border, or accent border) rather than lifting a card's shadow, keeping hover wrapped in @media (hover: hover) and (pointer: fine).
- **Do** respect `prefers-reduced-motion` (global CSS neutralizes all animations) and use `faster` / `fast` for UI transitions, `moderate` / `slow` only for modal and drawer entry/exit.
- **Do** keep the light/dark switch on the `.dark` class only, with `color-scheme` tied to the same class.
- **Do** use the `sidebar` condition from `packages/panda-preset/src/sidebar.ts` for both CSS and JS so breakpoints never diverge.

### Don't:

- **Don't** add colors outside the six ramps (`sand` / `accent` / `danger` / `horse` / `person` / `theme`); preset-panda colors are intentionally absent.
- **Don't** use `borderSubtle` on inputs, buttons, or selectable controls; it fails 3:1.
- **Don't** use `filter: brightness()` or opacity to dim disabled controls; switch to the disabled tokens (`bgDisabled`, `textSecondary`) to keep contrast measurable.
- **Don't** use raw spacing numbers (`p="4"` etc.) or half-pixel type steps; both scales are closed.
- **Don't** write a raw radius (`borderRadius: "14px"`); use `xs` 4 / `sm` 8 / `md` 12 / `pill`, and `pill` only for things that cannot be pressed. `panda/*/prefer-token` enforces this.
- **Don't** use shadows outside `inset` / `xs` / `sm` / `md` (`none` for flat surfaces), don't hardcode shadow values or colors in components, and don't use `bgGradient` or bevel highlights on solid buttons. Solid buttons (`primary` / `dangerSolid`) stay flat (`boxShadow: none`) with solid `bg` tokens.
- **Don't** hide interactive controls behind hover-only states; hover styles are wrapped in `@media (hover: hover) and (pointer: fine)`.
- **Don't** put disabled or pending styling on links via opacity alone; buttons keep their disabled tokens and links keep their underline / focus ring.
- **Don't** use color as the only signal; current location also carries `aria-current="page"` and bold weight, selected segments are bold, selected calendar cells carry the fill.
- **Don't** introduce a bundled font or a second font family; typography is the system `sans-serif` and icons are `lucide-react` at stroke 1.7.
- **Don't** use negative or offset focus rings other than the 2px ring (offset 2px, inner -2px) and swap to `focusRingOnSolid` on filled controls.
