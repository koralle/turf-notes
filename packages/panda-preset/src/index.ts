import { definePreset } from "@pandacss/dev";
import presetPanda from "@pandacss/preset-panda";

import { colorRamps, semanticColors } from "./palette";
import { sidebarMedia } from "./sidebar";

// 同じ理由で fonts も置き換える（preset の値は配列なので extend では上書きできない）。
// 書体は環境の sans-serif だけに任せる（同梱書体を持たない）。
const presetFonts = {
  ...presetPanda.theme.tokens.fonts,
  sans: {
    value: ["sans-serif"],
  },
};

// 影色は sand の色相（H=95）に寄せた暗色を全段で共有する（純黒は使わない）。
const SHADOW_INK = {
  base: "oklch(26% 0.014 95",
  _dark: "oklch(6% 0.006 95",
};

/**
 * デザインの正本は `design/mockups/` のモックアップ。
 * 色は「無彩色＋深緑1色」に絞り、タグの種類だけ色で区別する。
 *
 * UI パッケージとアプリの両方がこの preset を使う。`presets` の最後に置くこと
 * （後に書いた preset が先のものを上書きする）。
 */

const uiPreset = definePreset({
  name: "turf-notes-ui",
  theme: {
    // 色は3層。primitive（src/lib/palette.ts）は段に名前を振った値、semantic は
    // 用途（semanticTokens.colors）、component は recipe 側。
    // tokens.colors は extend ではなく置き換えなので、preset-panda の Tailwind 由来の色
    // （red / blue / amber / gray / neutral …）は一切残らない。名前の衝突を避けるのでは
    // なく、preset の色を持たない構成にしている。ADR-0008。
    tokens: {
      colors: colorRamps,
      fonts: presetFonts,
      // 文字サイズは 360px → 1280px で動く流体の段。最小側は「読める床」、
      // 最大側は「版面に余裕がある」前提で決めている。
      //
      // 段の間隔は最低 1px。0.5px 刻みの段は作らない（和文では見分けられず、
      // 微調整が積もるだけ）。最小の段は 12px を下回らない——better-typography の
      // 床で、チップやタブの文字もこれを守る。
      //
      // `tokens` に置いて preset-panda の数字段（2xs〜9xl）を丸ごと置き換える。
      // 残すと `fontSize="14"` が効いてしまい（=14rem ではなく段の 14 番目）、
      // 段がまた増える。色を置き換えているのと同じ理由。
      //
      // root の font-size は流体にしない——余白の段が rem なので、root を動かすと
      // 余白まで一緒に伸びる（ADR-0009 のスケールが崩れる）。
      // 入力欄だけは iOS の自動ズームを避けるためにモバイルで `inputFloor`（1rem）を使う。
      // 角丸は 3 段＋円だけ。値の順序がそのまま階層の順序になる
      // （文字の内側 4 < 操作と行 8 < 容器・浮く面 12）。
      // 8 と 10 のような 2px 差の段は作らない（見る人にも読む人にも選び分けられない）。
      // 14px 以上は「影で階層を語るカードUI」の語彙で、1px の罫で区切るこの画面には合わない。
      // 段は `borderRadius` の直値としてではなく、必ずこの名前で使う
      // （直値は Oxlint の panda/prefer-token が落とす）。ADR-0010。
      radii: {
        // kbd・インラインコード・日付の区画・カレンダーのセル・セグメントの区画
        xs: { value: "4px" },
        // 操作部品と一覧の行（ボタン、入力欄、セレクト、ナビ行、メニュー項目）
        sm: { value: "8px" },
        // 容器と浮く面（カード、ダイアログ、ポップオーバー、メニュー面）
        md: { value: "12px" },
        // 押せない丸（タグチップ、バッジ、件数、ドット、アバター、アイコンの円）
        pill: { value: "999px" },
      },
      fontSizes: {
        // 12 → 13px。メタ・補助ラベル・タブ・チップ・カレンダーの曜日
        meta: { value: "clamp(0.75rem, 0.7255rem + 0.1087vw, 0.8125rem)" },
        // 13 → 14px。ボタン・ナビ・メニュー・リスト項目
        ui: { value: "clamp(0.8125rem, 0.788rem + 0.1087vw, 0.875rem)" },
        // 15 → 16px。本文・Markdown・カードの見出し・大きいボタン
        prose: { value: "clamp(0.9375rem, 0.913rem + 0.1087vw, 1rem)" },
        // 16 → 18px。ダイアログとモバイルヘッダーの見出し
        subhead: { value: "clamp(1rem, 0.9511rem + 0.2174vw, 1.125rem)" },
        // 19 → 24px。ページ見出し（h1）とメモの題名
        display: {
          value: "clamp(1.1875rem, 1.0652rem + 0.5435vw, 1.5rem)",
        },
        // iOS の自動ズームを避けるための入力欄の最小文字サイズ（16px）
        inputFloor: { value: "1rem" },
      },
    },
    extend: {
      textStyles: {
        body: {
          description:
            "地の文。書体は fonts.body、太さは本文の 400、行間は読みやすさ優先の loose。",
          value: {
            fontFamily: "body",
            fontWeight: "normal",
            letterSpacing: "prose",
            lineHeight: "loose",
          },
        },
        heading: {
          description:
            "見出し。地の文と同じ書体で、太さ・字間・行間だけ見出し用に締める。",
          value: {
            fontFamily: "body",
            fontWeight: "bold",
            letterSpacing: "wider",
            lineHeight: "snug",
          },
        },
      },
      tokens: {
        // モーション（Phase 3 で凍結）。UI の既定は 300ms 未満、400ms は
        // モーダル／シートの入場だけ。退場は入場より一段短くする。
        durations: {
          fastest: { value: "70ms" },
          faster: { value: "110ms" },
          fast: { value: "150ms" },
          // fast と moderate の間。行の面が次の行へ移るような、短いが目で追いたい移動。
          brisk: { value: "190ms" },
          moderate: { value: "240ms" },
          // moderate と slow の間。ドロワーの開く動作のように、減速を目で追える長さ。
          relaxed: { value: "350ms" },
          slow: { value: "400ms" },
          // ローディングスピナーの 1 回転
          spin: { value: "1s" },
        },
        borders: {
          // フォーカスリング（_focusVisible の outline 指定）
          focusRing: { value: "2px solid" },
        },
        letterSpacings: {
          // 本文の字間（textStyles.body と同じ値）
          prose: { value: "0.02em" },
          // 小見出し・メタラベルの字間
          eyebrow: { value: "0.08em" },
        },
        sizes: {
          // 2 回以上繰り返し現れる寸法（タッチ領域・部品・アイコン箱・ダイアログ・本文幅・画面高）
          // Note: "screen" は Panda 側で tokenCategory を null に落として prefer-token を無効化するため viewport にする。
          dotSm: { value: "6px" },
          controlXs: { value: "24px" },
          controlSm: { value: "28px" },
          controlMd: { value: "32px" },
          controlLg: { value: "36px" },
          touchTarget: { value: "44px" },
          controlXl: { value: "48px" },
          rowMin: { value: "52px" },
          emptyIcon: { value: "56px" },
          menuMin: { value: "168px" },
          popoverMaxH: { value: "240px" },
          dialogWidth: { value: "360px" },
          measure: { value: "46rem" },
          viewport: { value: "100vh" },
          viewportDynamic: { value: "100dvh" },
        },
        easings: {
          standard: { value: "cubic-bezier(0.2, 0, 0, 1)" },
          // 入場も退場も強い ease-out（standard と同じ値）で統一する。
          // 旧 exit は減速で始まる曲線で、閉じる瞬間がもっさり感じられた。
          enter: { value: "cubic-bezier(0.2, 0, 0, 1)" },
          exit: { value: "cubic-bezier(0.2, 0, 0, 1)" },
          // ドロワーの開閉用。即座に動き出して滑らかに減速する（easeOutQuad）。
          drawer: { value: "cubic-bezier(0.25, 0.46, 0.45, 0.94)" },
          linear: { value: "linear" },
        },
      },
      keyframes: {
        enter: {
          from: { opacity: "0", transform: "scale(0.97)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        exit: {
          from: { opacity: "1", transform: "scale(1)" },
          to: { opacity: "0", transform: "scale(0.97)" },
        },
        // 下から出る面（シート）専用。translateY(100%) は面自身の高さ分下から入る。
        sheetIn: {
          from: { transform: "translateY(100%)" },
          to: { transform: "translateY(0)" },
        },
        sheetOut: {
          from: { transform: "translateY(0)" },
          to: { transform: "translateY(100%)" },
        },
      },
      semanticTokens: {
        colors: semanticColors,
        // 影は「窪み（inset）」と「浮きの高さ（xs / sm / md）」の4トークン。
        // 落とす影は光源を真上（x=0）に揃えた2〜3層で組み、層ごとの不透明度は
        // 段が高いほど小さくする。`none` はトークンにせず boxShadow: "none" で扱う。
        // preset-panda の shadows（sm / md 等）を置き換え、直値はコンポーネントに書かない。
        shadows: {
          inset: {
            value: {
              base: `inset 0 1px 2px ${SHADOW_INK.base} / 0.08), inset 0 1px 1px ${SHADOW_INK.base} / 0.06)`,
              _dark: `inset 0 1px 2px ${SHADOW_INK._dark} / 0.35)`,
            },
          },
          xs: {
            value: {
              base: `0 1px 1px ${SHADOW_INK.base} / 0.05), 0 2px 4px ${SHADOW_INK.base} / 0.04)`,
              _dark: `0 1px 1px ${SHADOW_INK._dark} / 0.35), 0 2px 4px ${SHADOW_INK._dark} / 0.3)`,
            },
          },
          sm: {
            value: {
              base: `0 1px 2px ${SHADOW_INK.base} / 0.045), 0 3px 6px ${SHADOW_INK.base} / 0.04), 0 6px 12px ${SHADOW_INK.base} / 0.035)`,
              _dark: `0 1px 2px ${SHADOW_INK._dark} / 0.4), 0 3px 6px ${SHADOW_INK._dark} / 0.32), 0 6px 12px ${SHADOW_INK._dark} / 0.28)`,
            },
          },
          md: {
            value: {
              base: `0 1px 2px ${SHADOW_INK.base} / 0.04), 0 4px 8px ${SHADOW_INK.base} / 0.035), 0 10px 20px ${SHADOW_INK.base} / 0.03)`,
              _dark: `0 1px 2px ${SHADOW_INK._dark} / 0.45), 0 4px 8px ${SHADOW_INK._dark} / 0.38), 0 10px 20px ${SHADOW_INK._dark} / 0.32)`,
            },
          },
        },
        fonts: {
          // 地の文の書体。値はプリミティブ `fonts.sans` が正本。
          body: {
            value: {
              base: "{fonts.sans}",
            },
          },
        },
        // 余白（padding / margin / gap / inset offset）。rem で表し、root の文字サイズに
        // 追従させる。段は再利用される間隔の大きさで名付け、用途ごとのトークンは作らない
        // （`hair` だけは「髪の毛1本」という太さの名で、2px 段そのものを指す）。
        //
        // 刻みは 8px 以下が 2px、12px 以上が 4px（ADR-0009）。2px の段を `hair` として
        // 持つのは、行間・チップ内の2px が 7 箇所で直書きされていたため。
        // 画面の左右余白だけは fluid な `page` に寄せる
        // （1rem〜2rem を viewport の 4% で補間。旧 18px と md の 32 / 40px の
        // ばらつきとブレークポイントでの段差をなくす）。
        // 1px の境界・光学調整、safe-area を含む合成値、固定寸法に紐づく逃がし余白は
        // 段に寄せず、呼び出し側で px のまま書く。幅・高さの 100% のような相対値もそのまま。
        spacing: {
          page: { value: "clamp(1rem, 4vw, 2rem)" },
          hair: { value: "0.125rem" },
          xs: { value: "0.25rem" },
          sm: { value: "0.375rem" },
          md: { value: "0.5rem" },
          lg: { value: "0.75rem" },
          xl: { value: "1rem" },
          "2xl": { value: "1.25rem" },
          "3xl": { value: "1.5rem" },
          "4xl": { value: "2rem" },
          "5xl": { value: "3rem" },
        },
      },
    },
  },
  // ホバーは実ポインタのときだけ付ける。タッチ端末ではタップ後にホバー色が残るため。
  conditions: {
    hover: {
      "@media (hover: hover) and (pointer: fine)": {
        "&:is(:hover, [data-hover])": "@slot",
      },
    },
    // サイドバー（PC 用の2カラム）を出す条件。条件の文字列は ./sidebar が正本
    // （JS の matchMedia も同じ値を使う）。
    sidebar: `@media ${sidebarMedia}`,
  },
  // reduced-motion はここ1か所。utilities レイヤーに勝つため !important で止める。
  // View Transition 疑似要素と scroll-driven animation も防御的に止める。
  globalCss: {
    "@media (prefers-reduced-motion: reduce)": {
      "*, *::before, *::after": {
        animationDuration: "0.01ms !important",
        animationIterationCount: "1 !important",
        transitionDuration: "0.01ms !important",
        scrollBehavior: "auto !important",
      },
      "::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*)":
        {
          animation: "none !important",
        },
    },
  },
});

/**
 * アプリとパッケージが同じ preset 列を使う。片方だけに preset や condition を足すと、
 * 型は通るのに CSS が出ない（逆も起きる）ので、列ごと 1 か所に置く。
 * 上流の preset は名前の文字列で置く。Panda は文字列の preset を *設定ファイルのある
 * ディレクトリ* から解決する（`resolvePreset` → `importInstalledConfig(preset, cwd)`）ので、
 * `@pandacss/preset-base` / `preset-panda` は preset を読み込む側の devDependencies にも要る。
 */
export const uiPresets = [
  "@pandacss/preset-base",
  "@pandacss/preset-panda",
  uiPreset,
];

export default uiPreset;
