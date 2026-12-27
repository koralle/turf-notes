import { parseThemePreference, useTheme } from "../../../../../hooks/use-theme";

export const useThemePreference = () => {
  const { preference, setPreference } = useTheme();

  return {
    // 帯の値は文字列なので、知っている3つ以外は通さない。
    change: (value: string) => {
      setPreference(parseThemePreference(value));
    },
    preference,
  };
};
