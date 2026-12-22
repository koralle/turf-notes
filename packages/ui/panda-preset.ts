import { definePreset } from "@pandacss/dev";
import presetPanda from "@pandacss/preset-panda";

// preset-panda の green / gray は Tailwind 由来の色で、このアプリのスケールと同名のまま
// 同居してしまう。extend は深くマージするので上書きでは消せないため、色カテゴリごと
// 「preset から green / gray を抜いたもの」に置き換える（`theme.tokens` は extend と違い置き換え）。
const {
  gray: _presetGray,
  green: _presetGreen,
  ...presetColors
} = presetPanda.theme.tokens.colors;

// 同じ理由で fonts も置き換える（preset の値は配列なので extend では上書きできない）。
// preset の sans は日本語フォントを含まず、同梱している Noto Sans JP が効かなくなる。
// 和文はヒラギノ→Noto Sans JP、欧文は Helvetica Neue / Arial の順で解決する。
const presetFonts = {
  ...presetPanda.theme.tokens.fonts,
  sans: {
    value: [
      '"Helvetica Neue"',
      "Arial",
      '"Hiragino Kaku Gothic ProN"',
      '"Hiragino Sans"',
      '"Noto Sans JP"',
      "sans-serif",
    ],
  },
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
    tokens: {
      colors: presetColors,
      fonts: presetFonts,
    },
    // 幅の段は2種類だけ。混ぜない。
    //
    // - breakpoint（`md`）はページシェル専用。viewport を聞いてよいのは
    //   「サイドバーを出すか、下タブに切り替えるか」のような画面全体の骨格だけ。
    // - 部品の形は container で決める（下の containers / containerNames）。
    //
    // md は端末名（`768px`）ではなく、中身が入る幅から決める。ホームの上部バーは
    // 検索 + 新規ボタン + 隙間で中身 22.875rem（実測 366px）、両端の余白を入れると
    // 26.3125rem（実測 421px）。サイドバー 15.25rem を足すと 41.5625rem（665px）。
    // 折り返さないための余裕 0.6875rem（実測 11px）を足して 42.25rem。
    // px ではなく em なので、既定文字サイズを大きくしている人ほど早く切り替わる
    // （サイドバーと余白も rem なので同じ比率で伸びる）。
    breakpoints: {
      md: "42.25em",
    },
    // 部品は自分の箱に聞く。`container: "pane / inline-size"` を置いた要素が
    // 基準になり、子のスタイルで `@pane/row` のように参照する。
    // 段は用途ではなく「その幅で何ができるか」で名付ける。
    containerNames: ["pane"],
    containers: {
      // 1行を横並びにできる幅。メモ詳細カードの 4xl 余白はここから。
      row: "30rem",
      // 2ペイン。エディタの本文 25rem + 右レール 18.5rem + 左右余白 6rem。
      split: "50rem",
    },
    extend: {
      textStyles: {
        body: {
          description:
            "地の文。書体は fonts.body、太さは本文の 400、行間は読みやすさ優先の loose。",
          value: {
            fontFamily: "body",
            fontWeight: "normal",
            letterSpacing: "0.02em",
            lineHeight: "loose",
          },
        },
        heading: {
          description:
            "見出し。地の文と同じ書体で、太さ・字間・行間だけ見出し用に締める。",
          value: {
            fontFamily: "body",
            fontWeight: "bold",
            letterSpacing: "0.05em",
            lineHeight: "snug",
          },
        },
      },
      // トークンは3層。primitive は値そのもの（gray / green の11段、fonts.sans、
      // preset-panda の spacing / radii / fontSizes 等）、semantic は用途（下の
      // semanticTokens）、component は recipe 側（必要なときだけ足す）。単色14色は
      // gray / green スケール上の値ではないため、中間のスケールを作らず semantic 層に
      // 値のまま置く。名前と値は従来の primitive トークンから変えない。
      tokens: {
        // 読む幅の上限。15px の文字で 75 文字以内に収まる 70rem。一覧は上限を置かず
        // メインの幅いっぱいに広げ、上限は読む面（メモ詳細の本文・エディタの本文）だけに
        // 使う。上限を置いた列は `mx: auto` で中央に寄せる（片側に寄せると未完成に見える）。
        // `measurePadded` は左右のページ余白を含めた幅。
        sizes: {
          measure: { value: "70rem" },
          // 一覧の列（メモ一覧・タグ・レース・ホーム上部バー）。読む面より広いが上限は置く。
          // 13px の抜粋で 100 文字前後。これより広い画面では左右の余白に分ける。
          measurePage: { value: "90rem" },
          measurePadded: {
            value: "calc(var(--sizes-measure) + 2 * var(--spacing-page))",
          },
        },
        // 文字は操作部品・本文とも設計の固定値のまま（画面幅で拡大すると業務ツールが
        // Web ページに見える）。fluid にしてよいのはページ見出しだけで、
        // 17px → 19px（設定・一覧）と 20px → 24px（メモ詳細）の2段。
        fontSizes: {
          pageTitle: {
            value: "clamp(1.0625rem, 1.0136rem + 0.2174vw, 1.1875rem)",
          },
          pageTitleLarge: {
            value: "clamp(1.25rem, 1.1522rem + 0.4348vw, 1.5rem)",
          },
        },
        colors: {
          // 無彩色（R=G=B）の 11 段のスケール（明るい側から 10 → 110）。
          // preset の gray は上の tokens.colors で消しているので、`gray.*` はこの 1 系統だけ。
          gray: {
            10: { value: "#e8e8e8" },
            20: { value: "#dbdbdb" },
            30: { value: "#c9c9c9" },
            40: { value: "#b0b0b0" },
            50: { value: "#929292" },
            60: { value: "#717171" },
            70: { value: "#525252" },
            80: { value: "#383838" },
            90: { value: "#252525" },
            100: { value: "#181818" },
            110: { value: "#0f0f0f" },
          },
          // 基準色 #15830d から作った 11 段のスケール（明るい側から 10 → 110）。
          // preset の green は上の tokens.colors で消しているので、`green.*` はこの 1 系統だけ。
          green: {
            10: { value: "#a1ff97" },
            20: { value: "#94f88b" },
            30: { value: "#82e578" },
            40: { value: "#68cb60" },
            50: { value: "#48ab40" },
            60: { value: "#1e8917" },
            70: { value: "#006700" },
            80: { value: "#004b00" },
            90: { value: "#003500" },
            100: { value: "#002500" },
            110: { value: "#001b00" },
          },
        },
        // モーション（Phase 3 で凍結）。UI の既定は 300ms 未満、400ms は
        // モーダル／シートの入場だけ。退場は入場より一段短くする。
        durations: {
          fastest: { value: "70ms" },
          faster: { value: "110ms" },
          fast: { value: "150ms" },
          moderate: { value: "240ms" },
          slow: { value: "400ms" },
        },
        easings: {
          standard: { value: "cubic-bezier(0.2, 0, 0, 1)" },
          // 入場も退場も強い ease-out（standard と同じ値）で統一する。
          // 旧 exit は減速で始まる曲線で、閉じる瞬間がもっさり感じられた。
          enter: { value: "cubic-bezier(0.2, 0, 0, 1)" },
          exit: { value: "cubic-bezier(0.2, 0, 0, 1)" },
          drawer: { value: "cubic-bezier(0.32, 0.72, 0, 1)" },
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
        colors: {
          // 命名は用途で揃える。canvas=画面の地、surface=面、fg=文字、border=境界。
          // 地は白い面が浮いて見える濃さにする（Apple メモ／Craft の一覧画面と同じ作法）。
          // 色相は無彩色寄りのまま、深緑1色をアクセントとして残す。
          canvas: { value: "#f4f3ef" },
          surface: { value: "#ffffff" },
          surfaceSubtle: { value: "#eceae3" },
          fg: { value: "#1d1c18" },
          // 補助テキストは小さく出すので、WCAG AA の 4.5:1 を満たす濃さにする。
          fgMuted: { value: "#54534d" },
          fgFaint: { value: "#6e6c64" },
          fgOnSubtle: { value: "#403f38" },
          border: { value: "#e3e0d5" },
          // 入力欄・セレクトの境界。面と地のどちらに対しても 3:1 以上にする（WCAG 1.4.11）。
          // カードや区切り線は border のままでよい（面の影が境界を担う）。
          borderField: { value: "#8f8b7d" },
          // accentSubtle の面に載せても AA (4.5:1) を満たす濃さにする。
          accent: { value: "#166534" },
          accentSubtle: { value: "#e7f4ec" },
          horse: { value: "#166534" },
          horseSubtle: { value: "#e7f4ec" },
          // personSubtle の上に載る文字なので AA (4.5:1) を満たす濃さにする（旧 #2563eb は 4.49:1）。
          person: { value: "#1d4ed8" },
          personSubtle: { value: "#e9effd" },
          theme: { value: "#8a5a08" },
          themeSubtle: { value: "#f7efda" },
          danger: { value: "#b42318" },
        },
        fonts: {
          // 地の文の書体。値はプリミティブ `fonts.sans` が正本。
          body: {
            value: {
              base: "{fonts.sans}",
            },
          },
        },
        // 余白（padding / margin / gap / inset offset）。4px グリッドを rem で表し、
        // root の文字サイズに追従させる（旧来の 5 / 7 / 9 / 10 / 11 / 14 / 18 / 22px の
        // 生値を近い段へ寄せた）。段は再利用される間隔の大きさで名付け、用途ごとの
        // トークンは作らない。画面の左右余白だけは fluid な `page` に寄せる。
        //
        // fluid は clamp(最小, 切片rem + 傾きvw, 最大)。切片に rem を残すのは、
        // 拡大すると vw だけの値は縮む（ズームで CSS 幅が半分になる）ため。
        // 上限は最小の 2.5 倍まで（WCAG 1.4.4 の 200% を満たす）。
        // 1px の境界・光学調整、safe-area を含む合成値、固定寸法に紐づく逃がし余白は
        // 段に寄せず、呼び出し側で px のまま書く。幅・高さの 100% のような相対値もそのまま。
        spacing: {
          // 左右。0.25rem + 3.5vw は 16px（343px 以下）→ 32px（800px 以上）で、
          // 従来の 16px → 32px の見え方を変えずに、拡大しても潰れない形にしたもの。
          page: { value: "clamp(1rem, 0.25rem + 3.5vw, 2rem)" },
          // ページ上部。1rem（360px）→ 2rem（1280px）。全ページの上端で使う。
          pageTop: { value: "clamp(1rem, 0.6087rem + 1.7391vw, 2rem)" },
          // 一覧ページの見出しなど、一段軽いページ上部。0.75rem → 1.5rem。
          pageTopCompact: {
            value: "clamp(0.75rem, 0.4565rem + 1.3043vw, 1.5rem)",
          },
          xs: { value: "0.25rem" },
          sm: { value: "0.375rem" },
          md: { value: "0.5rem" },
          lg: { value: "0.75rem" },
          xl: { value: "1rem" },
          "2xl": { value: "1.25rem" },
          "3xl": { value: "1.5rem" },
          "4xl": { value: "2rem" },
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
    // 入力手段は主ポインタだけでなく「触れるポインタがあるか」で分ける。
    // タッチ対応ノート PC は pointer: fine だが any-pointer: coarse も真になる。
    pointerCoarse: "@media (any-pointer: coarse)",
    // 触れるポインタが無いときだけ詰める（タッチ対応ノート PC では 44px / 16px を保つ）。
    pointerFine: "@media (pointer: fine) and (not (any-pointer: coarse))",
    // 横向きスマホ。幅は広いが高さが足りないので、PC 用の2カラム（サイドバー・上部バー）をやめる。
    // 32.5em は 520px。px で書くと文字を大きくしている人に効かないので em で持つ。
    shortTouch: "@media (max-height: 32.5em) and (pointer: coarse)",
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
 */
export const uiPresets = [
  "@pandacss/preset-base",
  "@pandacss/preset-panda",
  uiPreset,
];

export default uiPreset;
