import { generateMemoSeeds, generatedTagSeeds } from "./seed-generated";
import type { MemoSeed, TagSeed } from "./seed-types";

const curatedTagSeeds: readonly TagSeed[] = [
  { kind: "horse", name: "イクイノックス" },
  { kind: "horse", name: "ジャスティンミラノ" },
  { kind: "horse", name: "シャフリヤール" },
  { kind: "horse", name: "スターズオンアース" },
  { kind: "horse", name: "ソダシ" },
  { kind: "horse", name: "ドウデュース" },
  { kind: "horse", name: "パンサラッサ" },
  { kind: "horse", name: "リバティアイランド" },
  { kind: "person", name: "C.ルメール" },
  { kind: "person", name: "友道康夫" },
  { kind: "person", name: "国枝栄" },
  { kind: "person", name: "川田将雅" },
  { kind: "person", name: "武豊" },
  { kind: "person", name: "矢作芳人" },
  { kind: "theme", name: "ペース" },
  { kind: "theme", name: "データ" },
  { kind: "theme", name: "パドック" },
  { kind: "theme", name: "パドックの見方" },
  { kind: "theme", name: "スタミナ" },
  { kind: "theme", name: "血統" },
  { kind: "theme", name: "距離" },
  { kind: "theme", name: "騎乗" },
  { kind: "theme", name: "調教" },
  { kind: "theme", name: "展開" },
  { kind: "theme", name: "馬場" },
];

const raceMemos: readonly MemoSeed[] = [
  {
    body: [
      "パドックで発汗が目立ち、気合が入りすぎていた。返し馬は素軽く、歩様に硬さはない。",
      "稍重で内が荒れ気味。道中は中団で脚を溜めて、4角で外へ出す形が理想。",
    ].join("\n\n"),
    key: "oaks-2025",
    linkTo: ["liberty-island"],
    race: { date: "2025-05-25", name: "オークス", number: 11, venue: "東京" },
    tagNames: ["馬場", "パドック", "リバティアイランド"],
  },
  {
    body: [
      "4角で外へ出す競馬が続いている。今週も先行勢が止まる流れなら、差しに寄せたい。",
      "パドックは落ち着いていて、馬体に張りがある。",
    ].join("\n\n"),
    key: "tenno-sho-aki-2025",
    linkTo: ["equinox", "pace-reading"],
    race: {
      date: "2025-10-26",
      name: "天皇賞（秋）",
      number: 11,
      venue: "東京",
    },
    tagNames: ["イクイノックス", "川田将雅", "展開"],
    title: "東京の外差しは続いているか",
  },
  {
    body: [
      "桜花賞は阪神マイル。前哨戦で見せた上がりは33秒台だが、道中で息を入れられていた。",
      "- 牝馬のマイル戦は、3角までの折り合いで9割決まる",
      "- 外枠の先行馬は、向正面で一度も外へ出さずに運びたい",
    ].join("\n\n"),
    key: "oka-sho-2025",
    linkTo: ["distance-note", "pace-reading"],
    race: { date: "2025-04-06", name: "桜花賞", number: 11, venue: "阪神" },
    tagNames: ["距離", "ペース", "リバティアイランド"],
  },
  {
    body: [
      "皐月賞の中山2000mは、1角までの位置取りで脚の使い方が変わる。",
      "内有利の馬場だが、4角で外へ出すと最後に坂が残る。",
      "血統的にはサンデー系の瞬発力より、ロベルト系の持続力が効く条件。",
    ].join("\n\n"),
    key: "satsuki-sho-2025",
    linkTo: ["bloodline-note", "justin-milano"],
    race: { date: "2025-04-20", name: "皐月賞", number: 11, venue: "中山" },
    tagNames: ["血統", "距離", "ジャスティンミラノ"],
    title: "中山2000mの位置取り",
  },
  {
    body: [
      "ダービーは瞬発力勝負になりやすい。上がり最速を出した馬より、上がり3位以内で差を詰めた馬を上位に取る。",
      "今年は道悪の可能性。稍重なら、内を回した馬が残る。",
    ].join("\n\n"),
    key: "derby-2025",
    linkTo: ["training-note", "distance-note", "shahryar"],
    race: {
      date: "2025-06-01",
      name: "日本ダービー",
      number: 11,
      venue: "東京",
    },
    tagNames: ["距離", "調教", "ジャスティンミラノ"],
  },
  {
    body: [
      "帝王賞は大井2000m。地方のダートは時計がかかるので、スタミナ寄りの血統が残る。",
      "中央からの遠征馬は、輸送で気持ちが入りすぎていないかをパドックで見たい。",
    ].join("\n\n"),
    key: "teio-sho-2025",
    linkTo: ["stamina-note"],
    race: { date: "2025-06-25", name: "帝王賞", number: 11, venue: "大井" },
    tagNames: ["スタミナ", "パドック", "パンサラッサ"],
  },
  {
    body: [
      "宝塚記念は阪神2200m。中距離のG1としては珍しく、前半から流れやすい。",
      "逃げ馬が作るペースを見て、捲りか差しかを決める。",
    ].join("\n\n"),
    key: "takarazuka-2025",
    linkTo: ["pace-reading", "panthera-rassa"],
    race: {
      date: "2025-06-29",
      name: "宝塚記念",
      number: 11,
      venue: "阪神",
    },
    tagNames: ["ペース", "展開"],
  },
  {
    body: [
      "札幌記念は洋芝。洋芝の力の要る馬場では、時計より「走破の形」を見た方がいい。",
      "先行して直線で甘くなった馬は、次走も距離を詰めるべきではない。",
    ].join("\n\n"),
    key: "sapporo-kinen-2025",
    race: {
      date: "2025-08-24",
      name: "札幌記念",
      number: 11,
      venue: "札幌",
    },
    tagNames: ["馬場", "展開"],
    title: "洋芝は時計より形",
  },
  {
    body: [
      "スプリンターズSは中山1200m。1角までの1200mが短く、枠順と発馬でほぼ決まる。",
      "外枠の逃げ馬は、1角までに内に入れないと3角で外を回して残らない。",
    ].join("\n\n"),
    key: "sprinters-stakes-2025",
    linkTo: ["riding-note"],
    race: {
      date: "2025-09-28",
      name: "スプリンターズS",
      number: 11,
      venue: "中山",
    },
    tagNames: ["距離", "騎乗"],
  },
  {
    body: [
      "エリザベス女王杯は京都2200m、外回り。直線が長く、3角で外へ出せるかがすべて。",
      "馬場が渋ると内が良くなるので、前日の雨量ではなく当日朝の含水率を見る。",
    ].join("\n\n"),
    key: "queen-elizabeth-2025",
    linkTo: ["track-reading", "stars-on-earth"],
    race: {
      date: "2025-11-16",
      name: "エリザベス女王杯",
      number: 11,
      venue: "京都",
    },
    tagNames: ["馬場", "スターズオンアース"],
  },
  {
    body: [
      "有馬記念は中山2500m。2周目の3角で内を突けるか、外に回すかを決める場所。",
      "今年は長距離の実績より、中山で脚を溜められるかを見たい。",
    ].join("\n\n"),
    key: "arima-kinen-2025",
    linkTo: ["stamina-note", "equinox"],
    race: {
      date: "2025-12-14",
      name: "有馬記念",
      number: 11,
      venue: "中山",
    },
    tagNames: ["スタミナ", "展開", "イクイノックス"],
  },
];

const horseMemos: readonly MemoSeed[] = [
  {
    body: [
      "ドウデュースの氣性",
      "ゲート内で立ち上がる癖が残る。駐立の練習を重ねたというが、発走直前は目が合わない。",
      "折り合いは付くので、道中で脚を使わなければ末は確実。",
    ].join("\n\n"),
    key: "doyoue",
    linkTo: ["tenno-sho-aki-2025", "take-yutaka"],
    tagNames: ["ドウデュース", "武豊"],
  },
  {
    body: [
      "イクイノックスの踏み込み",
      "四肢をまっすぐ前に出す。走りが「滑らか」ではなく「正確」なタイプで、力のロスが少ない。",
      "東京の高速馬場ではこの正確さがそのまま時計になる。",
    ].join("\n\n"),
    key: "equinox",
    linkTo: ["tenno-sho-aki-2025", "bloodline-note", "arima-kinen-2025"],
    tagNames: ["イクイノックス", "血統", "C.ルメール"],
  },
  {
    body: [
      "リバティアイランドは、3歳牝馬にしては珍しく距離を延ばして良くなるタイプ。",
      "折り合いが付くので2200mまで問題ない。エリザベス女王杯なら軸にして良いと見ている。",
    ].join("\n\n"),
    key: "liberty-island",
    linkTo: ["oaks-2025", "queen-elizabeth-2025", "kawada-yuga"],
    tagNames: ["リバティアイランド", "距離", "川田将雅"],
  },
  {
    body: [
      "ジャスティンミラノの立ち回り",
      "位置を取れるのが強み。4角で内を突けるので、道悪の中山でも崩れにくい。",
      "血統はレイデオロ。瞬発力より持続力に寄っているので、皐月賞向きと見る。",
    ].join("\n\n"),
    key: "justin-milano",
    linkTo: ["satsuki-sho-2025", "bloodline-note"],
    tagNames: ["ジャスティンミラノ", "血統", "騎乗"],
  },
  {
    body: [
      "ソダシの状態は、パドックの毛艶がすべて。白毛は汚れが目立つぶん、手入れの良し悪しが分かる。",
      "今回は毛艶が良く、腹周りに張りがあった。",
    ].join("\n\n"),
    key: "sodashi",
    linkTo: ["paddock-reading", "kunieda"],
    tagNames: ["ソダシ", "パドック"],
  },
  {
    body: [
      "パンサラッサは、自分のペースで行かないと止まる。逆に、行ければ強い。",
      "スタートを合わせて、1角までの400mをどれだけ落ち着いて走れるかが唯一の課題。",
    ].join("\n\n"),
    key: "panthera-rassa",
    linkTo: ["teio-sho-2025"],
    tagNames: ["パンサラッサ", "ペース", "矢作芳人"],
  },
  {
    body: [
      "シャフリヤールは、ダービー馬にしては珍しく叩き良化型。",
      "休み明けは動かないが、2走目で一変する。血統はディープインパクト×マンフィーゴ。",
    ].join("\n\n"),
    key: "shahryar",
    linkTo: ["derby-2025"],
    tagNames: ["シャフリヤール", "血統"],
  },
  {
    body: [
      "スターズオンアースの強さは、道悪での安定感。",
      "牝馬ながら馬体に厚みがあり、稍重の京都で崩れない。",
    ].join("\n\n"),
    key: "stars-on-earth",
    linkTo: ["queen-elizabeth-2025"],
    tagNames: ["スターズオンアース", "馬場"],
  },
];

const personMemos: readonly MemoSeed[] = [
  {
    body: [
      "武豊の折り合い",
      "道中で馬の気持ちを下げない。ポジションは取るが、リズムを優先する。",
      "人気馬で負けるときのパターンも似ていて、最後の100mで差し返せない競馬になる。",
    ].join("\n\n"),
    key: "take-yutaka",
    linkTo: ["doyoue"],
    tagNames: ["武豊", "騎乗"],
  },
  {
    body: [
      "川田将雅の位置取り",
      "内枠の好位を取り切れるか、が持ち味。枠が外に出たときは、自分で動く判断が早い。",
      "牝馬のG1、特に京都の外回りでの好調ぶりが目立つ。",
    ].join("\n\n"),
    key: "kawada-yuga",
    linkTo: ["liberty-island", "queen-elizabeth-2025"],
    tagNames: ["川田将雅", "騎乗"],
  },
  {
    body: [
      "C.ルメールは、直線で追い出しが遅い馬を好む。",
      "出たなりで位置を取り、残り400mで追い出す。前走の東京のレースは典型的だった。",
    ].join("\n\n"),
    key: "lemaire",
    linkTo: ["equinox"],
    tagNames: ["C.ルメール", "騎乗"],
  },
  {
    body: [
      "友道康夫は、調教で馬を動かす量が少ない。使って良くなる馬が多く、叩き2走目を狙いやすい。",
      "逆に、休み明け初戦は割引が必要。",
    ].join("\n\n"),
    key: "tomichi",
    linkTo: ["training-note", "doyoue"],
    tagNames: ["友道康夫", "調教"],
  },
  {
    body: [
      "国枝栄は、牝馬を仕上げるのがうまい。",
      "白毛のソダシをここまで育てたように、気性の難しさを能力に変える。",
    ].join("\n\n"),
    key: "kunieda",
    linkTo: ["sodashi"],
    tagNames: ["国枝栄", "調教"],
  },
];

const themeMemos: readonly MemoSeed[] = [
  {
    body: [
      "馬場の読み方",
      "- 含水率は前日までの雨量ではなく、当日朝の散水で決まる",
      "- 内の荒れは3日目から。開催後半は外差しに傾く",
      "- 稍重の東京は、直線の坂を上ってからもう一伸びする馬を拾う",
    ].join("\n"),
    key: "track-reading",
    linkTo: ["oaks-2025", "sapporo-kinen-2025"],
    tagNames: ["馬場", "展開"],
  },
  {
    body: [
      "パドックの見方",
      "- 発汗、眼球の光り方、耳の向きで気持ちを見る",
      "- 腹周りが乾いているか、張っているか",
      "- 完歩の大きさより、左右のバランス。右前ばかり踏める馬は内に斜行しやすい",
      "## 順調なサイン",
      "",
      "毛艶が良く、首の振りが柔らかい。尾を振らない（振るときは発汗とセットで警戒する）。",
    ].join("\n"),
    key: "paddock-reading",
    linkTo: ["sodashi", "oaks-2025"],
    tagNames: ["パドックの見方", "パドック"],
  },
  {
    body: [
      "調教の見方",
      "- 坂路のラスト1Fは、追われてから何Fで反応したかを見る",
      "- 時計より、1Fごとの加速の形",
      "- 併せ馬で先着したかより、併せて崩れなかったか",
      "ラスト12秒台でも、前半から流しての12秒台は評価しない。",
    ].join("\n"),
    key: "training-note",
    linkTo: ["derby-2025", "tomichi"],
    tagNames: ["調教", "データ"],
    title: "調教は時計ではなく反応",
  },
  {
    body: [
      "展開の読み方",
      "",
      "| 逃げ馬 | 頭数 | 予想テン |",
      "| --- | --- | --- |",
      "| 内枠 | 1 | 3F 34.5 |",
      "| 外枠 | 1 | 3F 33.8 |",
      "",
      "> 逃げ馬が1頭なら、4角で捲るか、差しに寄せるかの2択になる。",
      "",
      "同型2頭がそろうと、どちらかが折り合いを欠いてペースが上がる。",
    ].join("\n"),
    key: "pace-reading",
    linkTo: ["takarazuka-2025", "track-reading"],
    tagNames: ["展開", "ペース"],
    title: "同型がそろったときは差し",
  },
  {
    body: [
      "血統は、瞬発力か持続力かで分けて見る。",
      "- サンデーサイレンス系: 瞬発力。直線の長いコース向き",
      "- ロベルト系: 持続力。坂のあるコース、道悪向き",
      "- キングマンボ系: スタミナと先行力",
      "母父で見ると、道悪の得意不得意が分かりやすい。",
    ].join("\n"),
    key: "bloodline-note",
    linkTo: ["bloodline-note-2"],
    tagNames: ["血統", "スタミナ"],
  },
  {
    body: [
      "血統メモ：ダート替わり",
      "芝で伸びきれなかった馬が、ダート替わりで走るのは、母系にダート実績がある場合に限る。",
      "父が芝血統でも、母父がダートなら替わり目は狙える。",
    ].join("\n\n"),
    key: "bloodline-note-2",
    linkTo: ["bloodline-note"],
    tagNames: ["血統", "距離"],
  },
  {
    body: [
      "距離の壁",
      "上がり3Fの順位が、距離延長でそのまま維持できるかは、折り合いで決まる。",
      "道中で1回も息を入れるポイントが無いまま走ると、最後の200mで必ず失速する。",
    ].join("\n\n"),
    key: "distance-note",
    linkTo: ["oka-sho-2025", "derby-2025"],
    tagNames: ["距離", "スタミナ"],
  },
  {
    body: [
      "騎乗の評価",
      "結果ではなく、4角でどこを通ったかで見る。",
      "- 内を回して勝った馬は、次走も内枠で",
      "- 外を回して3着なら、着順以上に評価する",
    ].join("\n"),
    key: "riding-note",
    linkTo: ["sprinters-stakes-2025", "lemaire"],
    tagNames: ["騎乗", "データ"],
  },
  {
    body: [
      "スタミナは、使った距離ではなく「同じペースで走り続けた距離」で測る。",
      "- 前半3Fが速くても、中盤で緩めば息が入る",
      "- 中盤の5Fが12秒台で並ぶと、最後に必ず止まる",
      "長距離戦は、道中のラップの並びを見た方が確実。",
    ].join("\n"),
    key: "stamina-note",
    linkTo: ["arima-kinen-2025"],
    tagNames: ["スタミナ", "データ"],
    title: "スタミナは使った距離では測れない",
  },
];

export const tagSeeds: readonly TagSeed[] = [
  ...curatedTagSeeds,
  ...generatedTagSeeds,
];

export const memoSeeds: readonly MemoSeed[] = [
  ...raceMemos,
  ...horseMemos,
  ...personMemos,
  ...themeMemos,
  ...generateMemoSeeds(raceMemos.map((memo) => memo.key)),
];
