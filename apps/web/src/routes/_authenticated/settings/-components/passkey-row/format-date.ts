export const formatDate = (value: Date | string): string => {
  const ms =
    value instanceof Date ? value.getTime() : new Date(value).getTime();

  if (Number.isNaN(ms)) {
    return "";
  }

  return new Date(ms).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" });
};
