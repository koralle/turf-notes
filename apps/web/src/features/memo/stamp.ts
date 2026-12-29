const stampFormatter = new Intl.DateTimeFormat("ja-JP", {
  day: "numeric",
  hour: "numeric",
  hourCycle: "h23",
  minute: "2-digit",
  month: "numeric",
  timeZone: "Asia/Tokyo",
  year: "numeric",
});

/** 投稿・更新の表示（2026/11/2 18:24、JST）。 */
export const stampLabel = (ms: number) => stampFormatter.format(new Date(ms));

/**
 * 「更新」に出す日時。未編集、または表示上（分まで）投稿と同じなら null。
 */
export const updatedStampLabel = (
  createdAt: number,
  updatedAt: number
): string | null => {
  if (updatedAt <= createdAt) {
    return null;
  }

  const label = stampLabel(updatedAt);

  return label === stampLabel(createdAt) ? null : label;
};
