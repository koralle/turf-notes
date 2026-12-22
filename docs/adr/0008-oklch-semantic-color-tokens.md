# 色トークンを OKLCH の三段構成にし、ライト／ダークを同じランプの段の差し替えで作る

色の正本はブランド色 `#166534` 1色。無彩色・accent・danger・タグ3種のそれぞれに OKLCH の段を持つランプを1本ずつ置き、ライトとダークは**同じランプの別の段を指す**ことで作る。段の値は1か所だけに書き、テーマごとに色を書き分けない。プリミティブ名は `sand` / `accent` / `danger` / `horse` / `person` / `theme`。

出口裕貴「[ダークテーマとアクセシビリティの融合したカラートークンの設計](https://speakerdeck.com/degudegu2510/dakutematoakusesibiriteinorong-he-sitakaratokunnoshe-ji)」（Qiita, フロントエンドカンファレンス北海道2024）の構成を土台にし、HSL を OKLCH に置き換えた。

## 決定

- **表記は `oklch(L C H)`**。Panda のトークンは任意の CSS 色文字列を受けるので、値を hex に戻さない。
- **色相は5系統 + 無彩色**。無彩色 95（現行 `#f4f3ef` の暖色）、accent 151.33（`#166534` をピン留め）、danger 29.5（`#b42318`）、タグは horse 196 / person 264 / theme 72。
- **ランプは1本を両テーマで共有する。** ライトは浅い段、ダークは深い段を指す。テーマごとに別の値を持たない。
- **段の明度は規則から作る。** `L(u) = 上端 - (上端-下端) · (u - 0.0682·sin(2πu))`。両端で 0.04 前後、中ほどで 0.09 前後になる（比 2.5）。明るい側だけを細かくするとダークの面が入らなくなるので、両端を細かく取る。
- **段数は役割が決める。** 無彩色 13 段、accent と danger は各 11 段、タグは各 5 段。置いた段は全てどれかの役割に使われる（`palette.test.ts` が検査する）。
- **彩度は色相ごとに、その色相が sRGB で出せる最大に対する割合で置く。** 割合は段の位置の折れ線で与える（0.03 → 0.20 → 0.85 → 0.95 → 0.30）。淡い面は低く、中ほどで最大、暗い側は「ダークの淡い面」として使うので 0.6 前後まで戻す。同じ L でも青は琥珀の3倍以上の彩度を取れるので、絶対値ではなく割合で揃える。
- **無彩色の彩度は 0.009 で頭打ち。** 名付けられない程度の暖色に留める。
- **切り替えは `_dark`（`.dark &`）のみ。** `_osDark` は使わない。`<html>` のクラス1つで切り替わり、`color-scheme` も同じクラスに紐づける。
- **段は1つも余らせない。** 下の対応表で、全段が少なくとも1つの役割に使われていることを確かめている。Qiita の「各色のステップ数を揃える」は、`Colors[hue][step]` で引く実装を前提にした規則なので採らない（Panda はトークンを名前で書くため、揃えると使わない段が増えるだけ）。
- **段と意味トークンは `packages/panda-preset/src/palette.ts` に置き、preset の組み立て（`src/index.ts`）はそれを差し込むだけにする。** 値が preset の中にあると規則を検査できない。`palette.test.ts` が色相の固定・明度の単調性・隣接段の間隔（0.03 以上）・両端が白黒に届かないこと・sRGB の内側であること・使われない段が無いこと・意味トークンが実在する段を指すことを検査する。

## なぜ Qiita の構成を採るか

デッキの主張は3つで、どれも現行の設計が踏んでいなかったもの。

1. **パレットは1つ、テーマは段の選び方**（スライド33「両モードで同じカラーパレットを使う」「ライトテーマを基準に色を決める」）。現行はライト専用で、ダークの値がどこにも無い。テーマごとに色を書き分ける形にすると、片方だけ直して片方を忘れる。
2. **同じ段でも色相によってコントラストが違う**（スライド40。ライトの段60で Green 2.8:1 / Blue 3.9:1 / Yellow 2.1:1 / Red 4.5:1）。段の番号で役割を決めると、色相を足したときに基準を割る。だから役割→段の対応は色相ごとに別に決め、決めた結果を実測して表に残す。
3. **三段構成**（スライド47・50）。primitive（段）→ alias（役割）→ component specific。現行は primitive がどこからも参照されておらず、22段のうち4段しか使われていなかった。段を両テーマで共有すると、1つの段が複数の役割に使われるので primitive が意味を持つ。

デッキから採らなかったもの:

- **alias 名に色相を入れる**（`greenContainer`）。ブランド色が変わると名前が嘘になる。ブランドは `accent`、カテゴリはドメインの語（`horse`）で名付ける。
- **全色相で段数を揃える**。上記のとおり。
- **無彩色をブランド色相に寄せる**（スライド36 は H=180 の緑がかったグレー）。このアプリの地色は `design/mockups/` のクリーム色が正本なので H=95 のまま。ブランドに寄せたい場合は `sand` の H を 95 → 151.33 に変えるだけで、彩度はそのまま使える。

## ランプ

| 段  | L   | C   | 値  | sRGB |
| --- | --- | --- | --- | ---- |

**sand（無彩色）**（H=95） — 地色のクリームをそのまま続けるため、色相 95 の暖色に寄せる。彩度は 0.009 で頭打ち（名付けられない程度）。

| 段  | L     | C      | 値        | sRGB |
| --- | ----- | ------ | --------- | ---- |
| 0   | 99.5% | 0.0002 | `#fdfdfd` | 内   |
| 10  | 95.6% | 0.0073 | `#f2f0eb` | 内   |
| 20  | 91.0% | 0.0090 | `#e3e1db` | 内   |
| 30  | 85.1% | 0.0090 | `#d0cec8` | 内   |
| 40  | 77.8% | 0.0090 | `#b8b7b0` | 内   |
| 50  | 69.3% | 0.0090 | `#9e9c96` | 内   |
| 60  | 60.0% | 0.0090 | `#82807a` | 内   |
| 70  | 50.7% | 0.0090 | `#676560` | 内   |
| 80  | 42.2% | 0.0090 | `#4f4e48` | 内   |
| 90  | 34.9% | 0.0090 | `#3c3a35` | 内   |
| 100 | 29.0% | 0.0090 | `#2d2b26` | 内   |
| 110 | 24.4% | 0.0090 | `#21201b` | 内   |
| 120 | 20.5% | 0.0090 | `#181713` | 内   |

**accent（ブランド）**（H=151.33） — 段70 がブランド色 `#166534` そのもの（ピン留め）。色相 151.33 を全段で保つ。

| 段  | L     | C      | 値        | sRGB |
| --- | ----- | ------ | --------- | ---- |
| 0   | 99.5% | 0.0002 | `#fdfdfd` | 内   |
| 10  | 94.6% | 0.0106 | `#e8efea` | 内   |
| 20  | 87.5% | 0.0461 | `#c1dfc7` | 内   |
| 30  | 77.7% | 0.0818 | `#90c69c` | 内   |
| 40  | 66.6% | 0.1031 | `#61a674` | 内   |
| 50  | 56.8% | 0.1142 | `#3b8a53` | 内   |
| 60  | 49.7% | 0.1160 | `#20743f` | 内   |
| 70  | 44.8% | 0.1083 | `#166534` | 内   |
| 80  | 37.6% | 0.0849 | `#164e29` | 内   |
| 90  | 25.7% | 0.0442 | `#112918` | 内   |
| 100 | 18.5% | 0.0158 | `#0e150f` | 内   |

**danger**（H=29.5） — 段70 が現行の `#b42318`。accent から 121.8°、horse から 32.5° 離れている。

| 段  | L     | C      | 値        | sRGB |
| --- | ----- | ------ | --------- | ---- |
| 0   | 99.5% | 0.0001 | `#fdfdfd` | 内   |
| 10  | 95.1% | 0.0029 | `#f1eeee` | 内   |
| 20  | 88.6% | 0.0118 | `#e1d7d5` | 内   |
| 30  | 79.8% | 0.0460 | `#d9b3ac` | 内   |
| 40  | 69.7% | 0.1121 | `#da8274` | 内   |
| 50  | 60.9% | 0.1867 | `#dc4939` | 内   |
| 60  | 54.4% | 0.1937 | `#c82c1f` | 内   |
| 70  | 50.0% | 0.1823 | `#b42318` | 内   |
| 80  | 40.9% | 0.1411 | `#861e15` | 内   |
| 90  | 26.1% | 0.0683 | `#3f150f` | 内   |
| 100 | 17.0% | 0.0224 | `#180c0a` | 内   |

**horse（タグ）**（H=196） — accent(151.33) から 44.7° 離す。青緑は sRGB で彩度を取れないので、他より控えめになる。

| 段  | L     | C      | 値        | sRGB |
| --- | ----- | ------ | --------- | ---- |
| 0   | 95.2% | 0.0021 | `#edefef` | 内   |
| 10  | 83.1% | 0.0419 | `#a9d1d0` | 内   |
| 20  | 61.8% | 0.0793 | `#439495` | 内   |
| 30  | 40.6% | 0.0619 | `#135454` | 内   |
| 40  | 28.5% | 0.0147 | `#222c2c` | 内   |

**person（タグ）**（H=264） — 青は暗部で最も彩度を取れる。同じ明度でも他より鮮やかになる。

| 段  | L     | C      | 値        | sRGB |
| --- | ----- | ------ | --------- | ---- |
| 0   | 95.2% | 0.0007 | `#efefef` | 内   |
| 10  | 83.1% | 0.0248 | `#bfc8d8` | 内   |
| 20  | 61.8% | 0.1542 | `#5581e1` | 内   |
| 30  | 40.6% | 0.2476 | `#0024cb` | 内   |
| 40  | 28.5% | 0.0589 | `#1b2947` | 内   |

**theme（タグ）**（H=72） — 琥珀は明るい側で彩度を取れないので、淡い面はほぼ無彩色に見える。

| 段  | L     | C      | 値        | sRGB |
| --- | ----- | ------ | --------- | ---- |
| 0   | 95.2% | 0.0011 | `#efefee` | 内   |
| 10  | 83.1% | 0.0412 | `#d9c4ab` | 内   |
| 20  | 61.8% | 0.0998 | `#ab7b3b` | 内   |
| 30  | 40.6% | 0.0779 | `#634110` | 内   |
| 40  | 28.5% | 0.0186 | `#302920` | 内   |

## 役割と段

| 役割                | ライト    | 値        | ダーク     | 値        |
| ------------------- | --------- | --------- | ---------- | --------- |
| `bgPage`            | sand.10   | `#f2f0eb` | sand.120   | `#181713` |
| `bgSurface`         | sand.0    | `#fdfdfd` | sand.110   | `#21201b` |
| `bgSunken`          | sand.20   | `#e3e1db` | sand.100   | `#2d2b26` |
| `bgHover`           | sand.30   | `#d0cec8` | sand.90    | `#3c3a35` |
| `bgDisabled`        | sand.30   | `#d0cec8` | sand.80    | `#4f4e48` |
| `borderSubtle`      | sand.20   | `#e3e1db` | sand.90    | `#3c3a35` |
| `borderDefault`     | sand.60   | `#82807a` | sand.50    | `#9e9c96` |
| `borderStrong`      | sand.70   | `#676560` | sand.40    | `#b8b7b0` |
| `textPrimary`       | sand.120  | `#181713` | sand.20    | `#e3e1db` |
| `textSecondary`     | sand.90   | `#3c3a35` | sand.30    | `#d0cec8` |
| `textTertiary`      | sand.80   | `#4f4e48` | sand.50    | `#9e9c96` |
| `accentSubtle`      | accent.10 | `#e8efea` | accent.90  | `#112918` |
| `accentSubtleHover` | accent.20 | `#c1dfc7` | accent.80  | `#164e29` |
| `accentBorder`      | accent.60 | `#20743f` | accent.50  | `#3b8a53` |
| `accentSolid`       | accent.70 | `#166534` | accent.40  | `#61a674` |
| `accentSolidHover`  | accent.80 | `#164e29` | accent.30  | `#90c69c` |
| `accentText`        | accent.70 | `#166534` | accent.30  | `#90c69c` |
| `accentOnSolid`     | accent.0  | `#fdfdfd` | accent.100 | `#0e150f` |
| `focusRing`         | accent.70 | `#166534` | accent.40  | `#61a674` |
| `dangerSubtle`      | danger.10 | `#f1eeee` | danger.90  | `#3f150f` |
| `dangerSubtleHover` | danger.20 | `#e1d7d5` | danger.80  | `#861e15` |
| `dangerBorder`      | danger.60 | `#c82c1f` | danger.50  | `#dc4939` |
| `dangerSolid`       | danger.70 | `#b42318` | danger.40  | `#da8274` |
| `dangerSolidHover`  | danger.80 | `#861e15` | danger.30  | `#d9b3ac` |
| `dangerText`        | danger.80 | `#861e15` | danger.30  | `#d9b3ac` |
| `dangerOnSolid`     | danger.0  | `#fdfdfd` | danger.100 | `#180c0a` |
| `horseSubtle`       | horse.0   | `#edefef` | horse.40   | `#222c2c` |
| `horseText`         | horse.30  | `#135454` | horse.10   | `#a9d1d0` |
| `horseDot`          | horse.20  | `#439495` | horse.20   | `#439495` |
| `personSubtle`      | person.0  | `#efefef` | person.40  | `#1b2947` |
| `personText`        | person.30 | `#0024cb` | person.10  | `#bfc8d8` |
| `personDot`         | person.20 | `#5581e1` | person.20  | `#5581e1` |
| `themeSubtle`       | theme.0   | `#efefee` | theme.40   | `#302920` |
| `themeText`         | theme.30  | `#634110` | theme.10   | `#d9c4ab` |
| `themeDot`          | theme.20  | `#ab7b3b` | theme.20   | `#ab7b3b` |

## Panda の形

`packages/panda-preset/src/index.ts` の `theme.extend` に置く。`value` は `{ base, _dark }` を受ける（`SemanticToken<Value, Condition>` の `RecursiveToken`）。`{colors.sand.10}` のようなトークン参照は条件値の中でも解決される。

実際に `panda codegen` / `panda cssgen` に通して確かめた:

- `{colors.sand.10}` は `--colors-bg-page: var(--colors-sand-10)` に解決される
- `_dark` は `:root { --colors-bg-page: var(--colors-sand-10) } .dark { --colors-bg-page: var(--colors-sand-140) }` を出力する（`.dark` が後なので同じ詳細度で勝つ）
- 数値キー（`sand.0` / `sand.10` / `sand.140`）は `ColorToken` の union に入り、`bg: "bgPage"` の型が通る
- **`tokens.colors` を丸ごと置き換えると preset-panda の色（red / blue / amber … `neutral` 含む）が全部消える。** 名前の衝突を避けるのではなく、preset の色を持たない構成にする。`bg: "transparent"` が4箇所あるので `transparent` だけは自前で足す

```ts
// primitive: 段に名前を振った値。コンポーネントからは触らない。
tokens: {
  colors: {
    sand: {
      0: { value: "oklch(99.5% 0.0030 95)" },
      10: { value: "oklch(96.2% 0.0050 95)" },
      20: { value: "oklch(92.8% 0.0080 95)" },
      30: { value: "oklch(88.5% 0.0100 95)" },
      40: { value: "oklch(78.0% 0.0130 95)" },
      50: { value: "oklch(68.0% 0.0140 95)" },
      60: { value: "oklch(60.0% 0.0150 95)" },
      70: { value: "oklch(54.5% 0.0150 95)" },
      80: { value: "oklch(49.0% 0.0150 95)" },
      90: { value: "oklch(44.0% 0.0140 95)" },
      100: { value: "oklch(39.5% 0.0130 95)" },
      110: { value: "oklch(35.0% 0.0120 95)" },
      120: { value: "oklch(29.5% 0.0110 95)" },
      130: { value: "oklch(24.5% 0.0100 95)" },
      140: { value: "oklch(20.5% 0.0090 95)" },
    },
    accent: {
      0: { value: "oklch(100.0% 0.0000 151.33)" },
      10: { value: "oklch(96.0% 0.0200 151.33)" },
      20: { value: "oklch(92.5% 0.0300 151.33)" },
      30: { value: "oklch(84.0% 0.1000 151.33)" },
      40: { value: "oklch(71.0% 0.1200 151.33)" },
      50: { value: "oklch(66.0% 0.1250 151.33)" },
      60: { value: "oklch(59.5% 0.0930 151.33)" },
      70: { value: "oklch(44.8% 0.1083 151.33)" },
      80: { value: "oklch(39.0% 0.0980 151.33)" },
      90: { value: "oklch(32.5% 0.0490 151.33)" },
      100: { value: "oklch(27.5% 0.0430 151.33)" },
      110: { value: "oklch(18.5% 0.0300 151.33)" },
    },
    danger: {
      0: { value: "oklch(100.0% 0.0000 29.5)" },
      10: { value: "oklch(95.5% 0.0170 29.5)" },
      20: { value: "oklch(92.0% 0.0250 29.5)" },
      30: { value: "oklch(74.5% 0.1400 29.5)" },
      40: { value: "oklch(66.0% 0.1550 29.5)" },
      50: { value: "oklch(63.5% 0.1440 29.5)" },
      60: { value: "oklch(61.0% 0.1650 29.5)" },
      70: { value: "oklch(50.0% 0.1823 29.5)" },
      80: { value: "oklch(44.0% 0.1700 29.5)" },
      90: { value: "oklch(32.5% 0.0550 29.5)" },
      100: { value: "oklch(27.5% 0.0480 29.5)" },
      110: { value: "oklch(17.0% 0.0250 29.5)" },
    },
    horse: {
      0: { value: "oklch(95.2% 0.0190 196)" },
      10: { value: "oklch(80.0% 0.1150 196)" },
      20: { value: "oklch(72.0% 0.1050 196)" },
      30: { value: "oklch(58.0% 0.0700 196)" },
      40: { value: "oklch(50.0% 0.0800 196)" },
      50: { value: "oklch(28.5% 0.0400 196)" },
    },
    person: {
      0: { value: "oklch(95.2% 0.0190 264)" },
      10: { value: "oklch(80.0% 0.0950 264)" },
      20: { value: "oklch(72.0% 0.1050 264)" },
      30: { value: "oklch(58.0% 0.2000 264)" },
      40: { value: "oklch(50.0% 0.1900 264)" },
      50: { value: "oklch(28.5% 0.0400 264)" },
    },
    theme: {
      0: { value: "oklch(95.2% 0.0190 72)" },
      10: { value: "oklch(80.0% 0.1680 72)" },
      20: { value: "oklch(72.0% 0.1250 72)" },
      30: { value: "oklch(58.0% 0.1100 72)" },
      40: { value: "oklch(50.0% 0.1060 72)" },
      50: { value: "oklch(28.5% 0.0400 72)" },
    },
  },
},
semanticTokens: {
  colors: {
    bgPage: { value: { base: "{colors.sand.10}", _dark: "{colors.sand.140}" } },
    bgSurface: { value: { base: "{colors.sand.0}", _dark: "{colors.sand.120}" } },
    bgSunken: { value: { base: "{colors.sand.20}", _dark: "{colors.sand.130}" } },
    bgHover: { value: { base: "{colors.sand.30}", _dark: "{colors.sand.110}" } },
    bgDisabled: { value: { base: "{colors.sand.30}", _dark: "{colors.sand.100}" } },
    borderSubtle: { value: { base: "{colors.sand.20}", _dark: "{colors.sand.110}" } },
    borderDefault: { value: { base: "{colors.sand.60}", _dark: "{colors.sand.60}" } },
    borderStrong: { value: { base: "{colors.sand.70}", _dark: "{colors.sand.50}" } },
    textPrimary: { value: { base: "{colors.sand.140}", _dark: "{colors.sand.20}" } },
    textSecondary: { value: { base: "{colors.sand.90}", _dark: "{colors.sand.40}" } },
    textTertiary: { value: { base: "{colors.sand.80}", _dark: "{colors.sand.50}" } },
    accentText: { value: { base: "{colors.accent.70}", _dark: "{colors.accent.30}" } },
    accentSubtle: { value: { base: "{colors.accent.10}", _dark: "{colors.accent.100}" } },
    accentSubtleHover: { value: { base: "{colors.accent.20}", _dark: "{colors.accent.90}" } },
    accentBorder: { value: { base: "{colors.accent.60}", _dark: "{colors.accent.60}" } },
    accentSolid: { value: { base: "{colors.accent.70}", _dark: "{colors.accent.50}" } },
    accentSolidHover: { value: { base: "{colors.accent.80}", _dark: "{colors.accent.40}" } },
    accentOnSolid: { value: { base: "{colors.accent.0}", _dark: "{colors.accent.110}" } },
    dangerText: { value: { base: "{colors.danger.70}", _dark: "{colors.danger.30}" } },
    dangerSubtle: { value: { base: "{colors.danger.10}", _dark: "{colors.danger.100}" } },
    dangerSubtleHover: { value: { base: "{colors.danger.20}", _dark: "{colors.danger.90}" } },
    dangerBorder: { value: { base: "{colors.danger.50}", _dark: "{colors.danger.50}" } },
    dangerSolid: { value: { base: "{colors.danger.70}", _dark: "{colors.danger.60}" } },
    dangerSolidHover: { value: { base: "{colors.danger.80}", _dark: "{colors.danger.40}" } },
    dangerOnSolid: { value: { base: "{colors.danger.0}", _dark: "{colors.danger.110}" } },
    horseSubtle: { value: { base: "{colors.horse.0}", _dark: "{colors.horse.50}" } },
    horseText: { value: { base: "{colors.horse.40}", _dark: "{colors.horse.10}" } },
    horseDot: { value: { base: "{colors.horse.30}", _dark: "{colors.horse.20}" } },
    personSubtle: { value: { base: "{colors.person.0}", _dark: "{colors.person.50}" } },
    personText: { value: { base: "{colors.person.40}", _dark: "{colors.person.10}" } },
    personDot: { value: { base: "{colors.person.30}", _dark: "{colors.person.20}" } },
    themeSubtle: { value: { base: "{colors.theme.0}", _dark: "{colors.theme.50}" } },
    themeText: { value: { base: "{colors.theme.40}", _dark: "{colors.theme.10}" } },
    themeDot: { value: { base: "{colors.theme.30}", _dark: "{colors.theme.20}" } },
  },
},
```

`index.css` の `color-scheme` はクラスに紐づける。ここを `light` のままにすると、ダークのときスクロールバーとフォーム部品だけ白いままになる。`prefers-color-scheme` と `.dark` を併記すると片方だけ当たる画面が出るので、機構はクラス1つに寄せる。

```css
html {
  color-scheme: light;
}
html.dark {
  color-scheme: dark;
}
body {
  color: var(--colors-text-primary);
  background: var(--colors-bg-page);
}
```

`<meta name="theme-color">` は CSS 変数もクラスも受けないので、タグを1枚置き、上のインラインスクリプトが `content` を書き換える。

## 移行

| 旧 | 新 | 備考 |
| --- | --- | --- |
| `canvas` | `bgPage` | `#f4f3ef` → `#f3f2ef` |
| `surface` | `bgSurface` | `#fff` → `#fefdfb`。段は白で止めない |
| `surfaceSubtle`（hover） | `bgHover` | `#eceae3` → `#dbd9d2`（やや濃い） |
| `surfaceSubtle`（面） | `bgSunken` | `#e9e7e1` |
| `fg` | `textPrimary` |  |
| `fgMuted` | `textSecondary` | `#54534c` → `#55534a` |
| `fgFaint` | `textTertiary` | `#66655e` → `#636057`。沈む面の上で 4.37:1 → 5.08:1 |
| `fgOnSubtle` | 削除 | 使用箇所ゼロ |
| `border`（区切り） | `borderSubtle` | 装飾。1.3:1 前後 |
| `borderField` | `borderDefault` | outline ボタンもこちらへ。1.32:1 → 3.89:1 |
| （新） | `borderStrong` | outline ボタンの hover 境界 |
| （新） | `focusRing` | 値は `accentSolid` と同じ段。役割名だけ分ける |
| `accent`（塗り） | `accentSolid` | ライトは段70 = `#166534` のまま |
| `accent`（文字） | `accentText` | ライトは同段、ダークで分かれる |
| `accentSubtle` | `accentSubtle` | 色相を 159 → 151.33 に揃える |
| `danger`（塗り） | `dangerSolid` |  |
| `danger`（文字） | `dangerText` |  |
| `red.50`（3箇所） | `dangerSubtle` | preset-panda の Tailwind 由来ランプへの依存を切る |
| `horse` / `horseSubtle` | `horseText` / `horseSubtle` | accent と同じ値だったのを分離し、青緑 H=196 へ |
| `person` / `personSubtle` | `personText` / `personSubtle` |  |
| `theme` / `themeSubtle` | `themeText` / `themeSubtle` | 琥珀 H=72 のまま |
| `gray.10` / `gray.40` / `green.70`（直書き） | `bgDisabled` / `borderStrong` / `accentSolidHover` | コンポーネントから primitive を消す |
| `#fff`（6箇所） | `accentOnSolid` / `dangerOnSolid` |  |
| `filter: brightness(0.92)` | 削除 | `dangerSolidHover` 等の実値に置き換える。描画時に決まる色は測れない |
| `rgb(… / 0.05〜0.32)`（18箇所） | 未対応 | 影は `better-ui` の管轄 |

## 実測

| 組                                     | 実測    | しきい値 |
| -------------------------------------- | ------- | -------- |
| ライト `textPrimary` / 面              | 17.65:1 | 4.5      |
| ライト `textSecondary` / 面            | 11.18:1 | 4.5      |
| ライト `textTertiary` / 地             | 7.38:1  | 4.5      |
| ライト `accentText` / `accentSubtle`   | 6.11:1  | 4.5      |
| ライト `accentOnSolid` / `accentSolid` | 7.03:1  | 4.5      |
| ライト `dangerOnSolid` / `dangerSolid` | 6.49:1  | 4.5      |
| ライト `borderDefault` / 面            | 3.89:1  | 3        |
| ライト `borderStrong` / hover の塗り   | 3.69:1  | 3        |
| ライト `focusRing` / hover の塗り      | 4.53:1  | 3        |
| ライト `horseText` / `horseSubtle`     | 7.58:1  | 4.5      |
| ライト `personText` / `personSubtle`   | 8.61:1  | 4.5      |
| ライト `themeText` / `themeSubtle`     | 7.93:1  | 4.5      |
| ダーク `textPrimary` / 面              | 12.46:1 | 4.5      |
| ダーク `textSecondary` / 面            | 10.33:1 | 4.5      |
| ダーク `textTertiary` / 地             | 6.53:1  | 4.5      |
| ダーク `accentText` / `accentSubtle`   | 7.89:1  | 4.5      |
| ダーク `accentOnSolid` / `accentSolid` | 6.39:1  | 4.5      |
| ダーク `dangerOnSolid` / `dangerSolid` | 6.78:1  | 4.5      |
| ダーク `borderDefault` / 面            | 5.93:1  | 3        |
| ダーク `borderStrong` / hover の塗り   | 5.63:1  | 3        |
| ダーク `focusRing` / hover の塗り      | 3.90:1  | 3        |
| ダーク `horseText` / `horseSubtle`     | 8.62:1  | 4.5      |
| ダーク `personText` / `personSubtle`   | 8.57:1  | 4.5      |
| ダーク `themeText` / `themeSubtle`     | 8.51:1  | 4.5      |

## Considered Options

- **テーマごとに意味トークンの値を持つ**（前案）: 現行の延長で書きやすいが、ライトとダークが独立に決まるので段が揃わない。実際に前案では無彩色が22個の別値になり、ライトの `sunken`(.937) と `hover`(.913) のように 0.024 差の区別できない段が残った。段を共有すると、その差は構造的に出ない。
- **無彩色をブランド色相（151.33）に寄せる**: デッキの方針。ただし地色のクリームはモックアップ由来の決定なので、緑がかったグレーにすると別物になる。H を1か所変えるだけで切り替えられる形にして、判断は保留する（このアプリは H=95 を選んだ）。
- **無彩色のランプ名を `neutral` にする**: preset-panda の Tailwind `neutral`（`neutral.50`〜`neutral.950`）と同じ名前空間に入り、`neutral.0` と `neutral.200` が同居する。`sand` にして避けた。
- **段数を全色相で12に揃える**（デッキの方針）: 無彩色は15段必要で、タグは3役割しか使わない。揃えると使わない段が24個増える。
- **タグを色で分けるのをやめる**: 監査 HIGH の `horse` 重複は構造ごと消えるが、種類を色で見分ける決定（`design/mockups/`）を覆す。文字ラベルが常に併記されているので色は補助に留まる。
- **danger の色相を accent から15°以内に寄せる**: 赤と緑では不可能。29.5 と 151.33 で 121.8° 離れている。

## Consequences

- 無彩色・accent・danger・タグ3種の6ランプが `packages/panda-preset/src/palette.ts` の正本になる。preset-panda の色は `tokens.colors` の置き換えで全て落ちる（`red` / `blue` / `amber` / `gray` / `neutral` を含む）。
- ダークでは塗りボタンのラベルが暗い緑／暗い赤になる（`accentOnSolid` ダーク = `#08160c`）。ライトの白文字と作法が揃わないが、地 `L0.205` の上で `L0.448` の塗りは沈むので、明るい塗りに暗いラベルを載せる。
- `horse` タグが緑から青緑に変わる。`person`（青）とは 68° 離れているが、同じ寒色なので並べると近く見える。チップの文字ラベルが効いている前提。
- `bgSunken` と `borderSubtle` はライトで同じ段20を指す。値が同じでも役割が違うので分けて持つ（入力欄の面を変えたときに分岐する）。
- ダークは `.dark` クラスで切り替わる。付ける主体が要るので、**初回描画の前にクラスを決めるインラインスクリプトが要る**（SSR なのでサーバーは `prefers-color-scheme` を知らない）。

  ```html
  <script>
    (() => {
      const saved = localStorage.getItem("theme");
      const dark = saved
        ? saved === "dark"
        : matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", dark);
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", dark ? "#181713" : "#f3f2ef");
    })();
  </script>
  ```

  これを `useEffect` にするとハイドレートまでライトで描かれてから暗転する。`<head>` の同期スクリプトに置く。

- トグル UI 自体は要件に無い（`docs/requirements.md` §7）。クラスと保存キーだけ先に用意し、設定画面にコントロールを出すかは別途決める。
- `borderSubtle`（1.3:1 前後）は区切り線とカードの縁にだけ使う。入力欄・ボタンの境界に使うと 1.4.11 を割る。監査で HIGH だったのはこの取り違えだった。

## ブラウザでの実測

Chrome（Playwright 経由）で実際に描画された色を測った。各要素の `color` を、
その要素が実際に載っている背景（祖先を遡って不透明な `background-color` を合成し、 `opacity` を掛けたもの）に対して測っている。ページの地に対してではない。

- 対象: `/` `/tags` `/settings` `/memos/new` `/memos/<id>` の5画面 × ライト／ダーク
- 文字: 各モード 958 要素。最小比はライト 6.11:1、ダーク 5.93:1（しきい値 4.5）
- キーボードフォーカス: Tab 6 回 × 両モード。リングは 7.03:1 / 5.59:1（しきい値 3）
- タグ候補のポップオーバーを開いた状態も両モードで測った

見つかって直したもの:

| 箇所                             | 直す前           | 直した後        |
| -------------------------------- | ---------------- | --------------- |
| 設定の「サインアウト」ボタンの枠 | 1.29:1 / 1.43:1  | 3.89:1 / 3.50:1 |
| メモ編集の本文欄（textarea）の枠 | 1.29:1 / 1.43:1  | 3.89:1 / 3.50:1 |
| タグ候補チップの枠               | 1.24:1（ダーク） | 3.36:1 以上     |

3つとも原因は同じで、区切り線のトークン（`borderSubtle`）を操作部品の縁に使っていた。 `borderSubtle` は装飾（カードの縁・区切り線）専用で、操作部品の縁は `borderDefault` （面に対して 3:1 以上）を使う。カードやポップオーバーの縁は影が境界を担うので `borderSubtle` のままでよい。この切り分けは役割の分離そのもので、値の問題ではない。

### 測っていないもの

- ホバー中の状態（`:hover` は自動化で当てられない）。`bgHover` 上の文字は宣言値から
  計算して全通過を確認しているが、描画では測っていない。
- 影18箇所と `backdrop-filter` の下で面がどう見えるか。ダークでは `rgb(28 27 23 / 0.12)` の影がほぼ見えない。浮きは `bgSurface` と `bgPage` の明度差が担っている。
- ダイアログの幕（`bgScrim`）の上に何が透けるか。
- 実機のガンマ・屋外の環境光。ヘッドレス Chromium の sRGB で測った値である。
- PC / タブレット縦横 / スマホ縦横のレイアウト。UI 変更時は PR にスクリーンショットを付ける。
