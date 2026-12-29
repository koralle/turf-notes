const stampFormatter = new Intl.DateTimeFormat("ja-JP", {
  day: "numeric",
  hour: "numeric",
  hourCycle: "h23",
  minute: "2-digit",
  month: "numeric",
  timeZone: "Asia/Tokyo",
  year: "numeric",
});

/** 投稿・最終更新の表示（2026/11/2 18:24、JST）。 */
export const stampLabel = (ms: number) => stampFormatter.format(new Date(ms));
