import { describe, expect, test } from "vite-plus/test";

import { colorRamps, semanticColors } from "./palette";
import type { ColorRamp } from "./palette";

/** `oklch(44.8% 0.1083 151.33)` を分解する。 */
const parse = (value: string) => {
  const m = /^oklch\((?<l>[\d.]+)% (?<c>[\d.]+) (?<h>[\d.]+)\)$/u.exec(value);

  if (m?.groups === undefined) {
    throw new Error(`oklch() でない値: ${value}`);
  }

  return {
    L: Number(m.groups["l"]) / 100,
    C: Number(m.groups["c"]),
    H: Number(m.groups["h"]),
  };
};

/** sRGB の内側か。外れるとブラウザが丸めて、隣り合う段が同じ色になる。 */
const inSrgb = ({ L, C, H }: { L: number; C: number; H: number }) => {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].every((v) => v >= -5e-4 && v <= 1 + 5e-4);
};

const RAMP_NAMES = [
  "sand",
  "accent",
  "danger",
  "horse",
  "person",
  "theme",
] as const;

/** 段を指す値か、幕のように不透明度を持つ生の oklch か。 */
const isColorValue = (value: string) =>
  /^(?:\{colors\.[a-z]+\.[0-9]+\}|oklch\(.+\))$/u.test(value);

type RampName = (typeof RAMP_NAMES)[number];

const rampOf = (name: RampName): ColorRamp => colorRamps[name];

const stepValue = (name: RampName, step: number) => {
  const found = rampOf(name)[String(step)];

  if (found === undefined) {
    throw new Error(`${name}.${step} が無い`);
  }

  return parse(found.value);
};

const stepsOf = (name: RampName) =>
  Object.keys(rampOf(name))
    .map(Number)
    .toSorted((a, b) => a - b);

/** `{colors.sand.10}` が指している段を `sand.10` の形で集める。 */
const referencedSteps = () =>
  new Set(
    Object.values(semanticColors)
      .flatMap((t) => [t.value.base, t.value._dark])
      .map((ref) => /\{colors\.(?<ramp>[a-z]+)\.(?<step>[0-9]+)\}/u.exec(ref))
      .filter((m): m is RegExpExecArray => m !== null)
      .map((m) => `${m.groups?.["ramp"] ?? ""}.${m.groups?.["step"] ?? ""}`)
  );

/** 隣り合う段の明度差（明るい側から）。 */
const gaps = (name: RampName) => {
  const ls = stepsOf(name).map((s) => stepValue(name, s).L);

  return ls.slice(1).map((l, i) => (ls[i] ?? l) - l);
};

/** 相対輝度（WCAG）。OKLCH から線形 sRGB に落として重み付けする。 */
const luminance = ({ L, C, H }: { L: number; C: number; H: number }) => {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return (
    0.2126 * (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) +
    0.7152 * (-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) +
    0.0722 * (-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
  );
};

/** 意味トークンが指す段の相対輝度。 */
const tokenLuminance = (
  token: keyof typeof semanticColors,
  mode: "base" | "_dark"
) => {
  const m = /\{colors\.(?<ramp>[a-z]+)\.(?<step>[0-9]+)\}/u.exec(
    semanticColors[token].value[mode]
  );

  if (m?.groups === undefined) {
    throw new Error(`${token} が段を指していない`);
  }

  return luminance(
    stepValue(m.groups["ramp"] as RampName, Number(m.groups["step"]))
  );
};

const contrast = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

describe("プリミティブなカラーパレット", () => {
  test.each([...RAMP_NAMES])("%s は1つの色相を保つ", (name) => {
    const hues = new Set(stepsOf(name).map((s) => stepValue(name, s).H));
    expect(hues.size).toBe(1);
  });

  test.each([...RAMP_NAMES])(
    "%s の明度は単調に下がり、隣り合う段は区別できる",
    (name) => {
      expect(gaps(name).filter((g) => g < 0.03)).toStrictEqual([]);
    }
  );

  test.each([...RAMP_NAMES])("%s の両端は白黒に届かない", (name) => {
    const steps = stepsOf(name);
    const first = steps[0] ?? 0;
    const last = steps.at(-1) ?? 0;
    expect(stepValue(name, first).L).toBeLessThan(1);
    expect(stepValue(name, last).L).toBeGreaterThan(0);
  });

  test.each([...RAMP_NAMES])("%s の全段が sRGB の内側にある", (name) => {
    const outside = stepsOf(name).filter((s) => !inSrgb(stepValue(name, s)));
    expect(outside).toStrictEqual([]);
  });

  test.each([...RAMP_NAMES])("%s に使われない段が無い", (name) => {
    const used = referencedSteps();

    const dead = stepsOf(name)
      .map((s) => `${name}.${s}`)
      .filter((ref) => !used.has(ref));

    expect(dead).toStrictEqual([]);
  });

  test("全ての意味トークンは実在する段を指す", () => {
    const known = new Set(
      RAMP_NAMES.flatMap((n) => stepsOf(n).map((s) => `${n}.${s}`))
    );

    const missing = [...referencedSteps()].filter((ref) => !known.has(ref));
    expect(missing).toStrictEqual([]);
  });

  test("意味トークンは必ずライトとダークの両方を持つ", () => {
    const broken = Object.entries(semanticColors).filter(
      ([, t]) => !isColorValue(t.value.base) || !isColorValue(t.value._dark)
    );

    expect(broken).toStrictEqual([]);
  });

  // bgDisabled は外す（無効な操作の文字は 1.4.3 の例外）。
  test("本文の3段はどの面の上でも 4.5:1 を満たす", () => {
    const texts = ["textPrimary", "textSecondary", "textTertiary"] as const;
    const surfaces = ["bgPage", "bgSurface", "bgSunken", "bgHover"] as const;

    const failing = ["base", "_dark"].flatMap((mode) =>
      texts.flatMap((text) =>
        surfaces.flatMap((surface) => {
          const ratio = contrast(
            tokenLuminance(text, mode as "base" | "_dark"),
            tokenLuminance(surface, mode as "base" | "_dark")
          );

          return ratio < 4.5
            ? [`${mode} ${text} on ${surface}: ${ratio.toFixed(2)}`]
            : [];
        })
      )
    );

    expect(failing).toStrictEqual([]);
  });
});
