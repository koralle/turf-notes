import type {
  Capability,
  OxlintRuleSeverity,
} from "oxlint-plugin-react-doctor";
import {
  REACT_DOCTOR_RULES,
  RECOMMENDED_RULES,
  TANSTACK_QUERY_RULES,
  TANSTACK_START_RULES,
} from "oxlint-plugin-react-doctor";
import react from "ultracite/oxlint/react";

// react-doctor CLI が package.json から組み立てるのと同じ能力の集合。
// react:18 / react:19 / react:19.2 は React 19.3 で満たされる階段。
// 依存を足したらここも足す（package.json からの自動導出はしていない）。
const capabilities: ReadonlySet<Capability> = new Set([
  "react",
  "react-aria",
  "react:18",
  "react:19",
  "react:19.2",
  "ssr",
  "tanstack-query",
  "tanstack-start",
  "typescript",
]);

const reactDoctorEntryByKey = new Map(
  REACT_DOCTOR_RULES.map((entry) => [entry.key, entry])
);

// oxlint の深刻度は `off` / `warn` / `error`、または `["error", オプション]` の配列で書ける。
// 落とすべきは `off` だけなので、有効側を数える。
type ReactPresetRules = NonNullable<typeof react.rules>;

type PresetRuleValue = ReactPresetRules[keyof ReactPresetRules];

const isEnabledSeverity = (value: PresetRuleValue): boolean =>
  Array.isArray(value) || value !== "off";

// Ultracite の react プリセットで実際に有効な組み込みルール名（接頭辞を落としたもの）。
// プリセットには off の項目も入っているので、値を見ないと「組み込みも react-doctor も
// 黙る」ルールができる。
const builtInReactRuleNames = new Set(
  Object.entries(react.rules ?? {}).flatMap(([key, value]) => {
    if (!isEnabledSeverity(value)) {
      return [];
    }

    return [key.slice(key.indexOf("/") + 1)];
  })
);

// Oxlint は rules をそのまま登録するだけで、CLI がやっている requires
// （そのライブラリが入っている時だけ有効）の判定をしない。宣言した能力で
// 満たせないルールを落とし、入っていないライブラリ向けのルールを走らせない。
// 移植版（oxc の react / jsx-a11y / react_perf 由来）は、組み込み側が有効な
// ものだけ落とす。同じ指摘を 2 回出さないため。
export const isReactDoctorRuleEnabled = (key: string): boolean => {
  const entry = reactDoctorEntryByKey.get(key);

  if (entry === undefined) {
    return false;
  }

  const { rule } = entry;

  if (
    rule.requires?.some((capability) => !capabilities.has(capability)) === true
  ) {
    return false;
  }

  if (
    rule.tags?.includes("react-jsx-only") === true &&
    !capabilities.has("react")
  ) {
    return false;
  }

  if (
    rule.disabledWhen?.some((capability) => capabilities.has(capability)) ===
    true
  ) {
    return false;
  }

  return !(entry.originallyExternal && builtInReactRuleNames.has(entry.id));
};

// react-doctor の推奨セットは既定で warning が多い。厳し目なので全件 error にする。
// tanstack 系は framework が global ではないため推奨セットに入らない。
const asErrors = (rules: Readonly<Record<string, OxlintRuleSeverity>>) => {
  const enabled: Record<string, "error"> = {};

  for (const key of Object.keys(rules)) {
    if (isReactDoctorRuleEnabled(key)) {
      enabled[key] = "error";
    }
  }

  return enabled;
};

export const reactDoctorConfig = {
  // react-doctor 本体（CLI）と同じ前提を渡す。`portedRuleMode` を curated に
  // しないと、oxc から移植した react 系ルールが upstream 挙動（誤検知寄り）で動く。
  settings: {
    "react-doctor": {
      capabilities: [...capabilities].toSorted(),
      framework: "tanstack-start",
      portedRuleMode: "curated",
    },
  },
  jsPlugins: [
    { name: "react-doctor", specifier: "oxlint-plugin-react-doctor" },
  ],
  rules: {
    ...asErrors(RECOMMENDED_RULES),
    ...asErrors(TANSTACK_START_RULES),
    ...asErrors(TANSTACK_QUERY_RULES),
  },
};
