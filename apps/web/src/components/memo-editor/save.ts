import type { TagId, TagKind } from "@turf-notes/domain";
import { venues } from "@turf-notes/domain";

import { client } from "../../rpc/client";

/** 下書き中に打ち込んだタグ。保存するまでサーバーには作らない（0件タグを残さないため）。 */
export interface PendingTag {
  kind: TagKind;
  name: string;
}

/** 3つ組がそろっていないレース情報を保存しようとしたときのエラー（画面側で止める）。 */
const raceIncompleteCode = "race-incomplete";
const raceIncompleteMessage = "開催日・競馬場・レース番号は3つそろえてください";

/** 定義済みのコードごとの保存エラー文言。表に無いものは汎用の文言にする。 */
export const saveErrorMessages = new Map([
  ["memo-conflict", "他の画面で更新されています。読み込み直してください"],
  [raceIncompleteCode, raceIncompleteMessage],
]);

/**
 * 入力中のレース欄から契約に渡すレースを作る。3つ組がそろっていなければ null。
 * 一部だけ入っている状態は黙って捨てず、保存を止めて知らせる。
 */
export const raceOfInput = ({
  date,
  name,
  number,
  venue,
}: {
  date: string;
  name: string;
  number: string;
  venue: string;
}) => {
  const venueParam = venues.find((item) => item === venue);

  if (date === "" || venueParam === undefined || number === "") {
    if (date !== "" || venue !== "" || number !== "") {
      throw Object.assign(new Error(raceIncompleteMessage), {
        code: raceIncompleteCode,
      });
    }

    return null;
  }

  const triple = { date, number: Number(number), venue: venueParam };
  const trimmedName = name.trim();

  return trimmedName === "" ? triple : { ...triple, name: trimmedName };
};

/** 下書き中に打ち込んだタグを作る。作成は冪等なので、やり直しても重複しない。 */
export const createPendingTags = async (
  pendingTags: PendingTag[]
): Promise<TagId[]> => {
  const created = await Promise.all(
    pendingTags.map(async (tag) => await client.tags.create(tag))
  );

  return created.map((tag) => tag.id);
};
