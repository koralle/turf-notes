import { createHash } from "node:crypto";

import { venues } from "@turf-notes/domain";

import type { MemoSeed, RaceSeed, TagSeed } from "./seed-types";

const generatedMemoCount = 300;
const raceDayIntervalMs = 7 * 24 * 60 * 60 * 1000;
const firstRaceDayMs = Date.UTC(2025, 0, 5);

const horsePrefixes = [
  "ゴールド",
  "シルバー",
  "レッド",
  "ブルー",
  "サン",
  "ムーン",
  "スター",
  "ノーブル",
  "ワイルド",
  "スイート",
];

const horseSuffixes = [
  "シャイン",
  "ダンサー",
  "スピリット",
  "リバー",
  "ストーム",
  "ブレイズ",
  "ウィンド",
  "ビート",
  "フラッシュ",
  "レジェンド",
  "スカイ",
  "レイン",
];

const personFamilyNames = [
  "佐々木",
  "高橋",
  "田中",
  "鈴木",
  "渡辺",
  "伊藤",
  "山本",
  "中村",
  "小林",
  "加藤",
  "吉田",
  "山田",
  "松本",
  "井上",
  "木村",
  "林",
  "清水",
  "森",
  "池田",
  "橋本",
];

const personGivenNames = ["健太", "翔平", "悠斗", "直樹", "亮太"];

const generatedThemes = [
  "斤量",
  "枠順",
  "天候",
  "馬体重",
  "装蹄",
  "厩舎",
  "外厩",
  "休養",
  "叩き",
  "昇級",
  "降級",
  "同型",
  "逃げ",
  "差し",
  "先行",
  "追込",
  "道悪",
  "高速馬場",
  "洋芝",
  "ダート",
  "小回り",
  "大回り",
];

const openings = [
  "パドックで落ち着きがあり、発汗も少ない。",
  "返し馬は素軽く、歩様に硬さがない。",
  "馬体に張りがあり、腹周りが乾いている。",
  "気合が入りすぎていて、耳を終始後ろに向けていた。",
  "完歩が大きく、左右のバランスも取れている。",
  "首の振りが柔らかく、力みがない。",
  "毛艶が良く、手入れが行き届いている。",
  "発汗が多く、気持ちが高ぶっている印象。",
  "歩様に硬さがあり、坂路でどうかを見たい。",
  "落ち着きはあるが、馬体に細さが残る。",
];

const observations = [
  "道中は中団で脚を溜めたい。",
  "4角で外へ出す形が理想。",
  "先行して直線で押し切る競馬が合う。",
  "内を回して脚を溜められれば残る。",
  "前半で位置を取れないと苦しい。",
  "折り合いが鍵で、道中で引っ掛かると終わる。",
  "ラスト3Fの切れは上位。",
  "持続力勝負になれば分がある。",
  "道悪になれば評価を上げたい。",
  "坂を上ってからの伸び脚が持ち味。",
  "距離延長はプラスに出そう。",
  "輸送を挟むと気持ちが入りやすい。",
];

const closings = [
  "次走は内枠で狙いたい。",
  "この舞台なら軸にして良い。",
  "相手なりに走るタイプで、穴まで。",
  "時計がかかる馬場なら浮上する。",
  "展開が向かないと厳しいので、相手次第。",
  "休み明けを一度使ってからが本番。",
  "斤量が鍵で、54kgなら重い。",
  "同じ条件でこその馬。コース替わりは割り引く。",
];

const notes = [
  "馬体重は前走比+6kg。",
  "調教の動きは目立たないが、地力で足りる。",
  "鞍上は継続で、手の内に入れている。",
  "同厩の僚馬が相手なら見送りたい。",
  "馬場が渋れば評価を上げる。",
  "距離は1400mがベスト。",
  "スタートは五分に出る。",
  "折り返しで一度気を抜く癖がある。",
];

const titles = [
  "内枠で脚を溜める形",
  "道悪で浮上する馬",
  "折り合い次第の一戦",
  "洋芝で変わる",
  "距離延長の是非",
  "前走の着順は度外視",
  "逃げ馬の残り方",
  "4角の位置取り",
  "輸送のある遠征",
  "叩き2走目の狙い",
];

const raceNamePrefixes = [
  "若葉",
  "青葉",
  "弥生",
  "卯月",
  "皐月",
  "水無月",
  "葉月",
  "長月",
  "神無月",
  "霜月",
  "師走",
  "初春",
  "春蘭",
  "白菊",
  "紅葉",
  "雪月",
];

const raceNameSuffixes = ["記念", "賞", "ステークス", "杯"];

const spreadOf = (index: number, slot: number): number =>
  Number.parseInt(
    createHash("sha256").update(`${index}:${slot}`).digest("hex").slice(0, 8),
    16
  );

const pick = <T>(pool: readonly T[], index: number, slot: number): T => {
  const value = pool[spreadOf(index, slot) % pool.length];

  if (value === undefined) {
    throw new Error("候補が空です");
  }

  return value;
};

const pickInTurn = <T>(pool: readonly T[], index: number, step: number): T => {
  const value = pool[(index * step) % pool.length];

  if (value === undefined) {
    throw new Error("候補が空です");
  }

  return value;
};

const horseTags: readonly TagSeed[] = horsePrefixes.flatMap((prefix) =>
  horseSuffixes.map((suffix) => ({
    kind: "horse" as const,
    name: prefix + suffix,
  }))
);

const personTags: readonly TagSeed[] = personFamilyNames.flatMap((family) =>
  personGivenNames.map((given) => ({
    kind: "person" as const,
    name: family + given,
  }))
);

const themeTags: readonly TagSeed[] = generatedThemes.map((name) => ({
  kind: "theme" as const,
  name,
}));

export const generatedTagSeeds: readonly TagSeed[] = [
  ...horseTags,
  ...personTags,
  ...themeTags,
];

const raceDayOf = (index: number): string =>
  new Date(firstRaceDayMs + index * raceDayIntervalMs)
    .toISOString()
    .slice(0, 10);

const raceOfIndex = (index: number): RaceSeed => {
  const venue = pick(venues, index, 1);
  const number = (spreadOf(index, 2) % 12) + 1;
  const base = { date: raceDayOf(index), number, venue };

  return index % 4 === 0
    ? {
        ...base,
        name:
          pick(raceNamePrefixes, index, 3) + pick(raceNameSuffixes, index, 4),
      }
    : base;
};

const tagNamesOfIndex = (index: number): readonly string[] => {
  const names = [
    pickInTurn(horseTags, index, 7).name,
    pickInTurn(personTags, index, 3).name,
  ];

  if (index % 3 === 0) {
    names.push(pickInTurn(themeTags, index, 5).name);
  }

  return names;
};

const bodyOfIndex = (index: number): string => {
  const lines = [
    pick(openings, index, 9),
    pick(observations, index, 10),
    pick(closings, index, 11),
  ];

  if (index % 4 !== 0) {
    lines.push(pick(notes, index, 13));
  }

  return lines.join("\n\n");
};

const linkKeysOfIndex = (
  index: number,
  linkTargets: readonly string[]
): readonly string[] => {
  if (index % 4 === 0) {
    return [pick(linkTargets, index, 8)];
  }

  if (index % 7 === 0) {
    return [`gen-${(index + 11) % generatedMemoCount}`];
  }

  return [];
};

export const generateMemoSeeds = (
  linkTargets: readonly string[]
): readonly MemoSeed[] =>
  Array.from({ length: generatedMemoCount }, (_, index) => {
    const key = `gen-${index}`;

    const base: MemoSeed = {
      body: bodyOfIndex(index),
      key,
      tagNames: tagNamesOfIndex(index),
    };

    const tagged =
      index % 2 === 0 ? { ...base, race: raceOfIndex(index) } : base;

    const titled =
      index % 3 === 0 ? { ...tagged, title: pick(titles, index, 12) } : tagged;

    const linkTo = linkKeysOfIndex(index, linkTargets);

    return linkTo.length === 0 ? titled : { ...titled, linkTo };
  });
