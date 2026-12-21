/**
 * 一覧に出す抜粋。見出しが本文の書き出しと重なるときは、その分を落とす。
 * タイトルが空のメモは見出し＝本文の1行目なので、そのままだと同じ一文が2回並ぶ。
 */
export const excerptAfterHeading = (
  heading: string,
  excerpt: string
): string => {
  const text = excerpt.trim();
  const title = heading.trim();

  if (title === "" || !text.startsWith(title)) {
    return text;
  }

  const rest = text.slice(title.length);

  // 見出しが語の途中で切れているだけ（例: 見出し「ソダシ」／本文「ソダシは強い」）は落とさない。
  if (rest !== "" && !rest.startsWith(" ")) {
    return text;
  }

  return rest.trim();
};
