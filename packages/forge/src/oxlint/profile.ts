import type { OxlintConfig, OxlintOverride } from "oxlint";

export type PackageOverride = Omit<OxlintOverride, "files"> & {
  files: string | string[];
};

export interface PackageLint {
  dir: string;
  plugins?: NonNullable<OxlintOverride["plugins"]>;
  jsPlugins?: NonNullable<OxlintOverride["jsPlugins"]>;
  rules?: NonNullable<OxlintOverride["rules"]>;
  overrides?: PackageOverride[];
  settings?: OxlintConfig["settings"];
}

export const definePackageLint = (
  dir: string,
  profile: Omit<PackageLint, "dir">
): PackageLint => ({ dir, ...profile });

const toRootRelative = (dir: string, files: string | string[]): string[] =>
  (Array.isArray(files) ? files : [files]).map((file) =>
    file.startsWith("!") ? `!${dir}/${file.slice(1)}` : `${dir}/${file}`
  );

export const expandOverrides = (profiles: PackageLint[]): OxlintOverride[] =>
  profiles.flatMap(({ dir, plugins, jsPlugins, rules, overrides = [] }) => {
    const expanded: OxlintOverride[] = [];

    if (
      plugins !== undefined ||
      jsPlugins !== undefined ||
      rules !== undefined
    ) {
      const packageOverride: OxlintOverride = { files: [`${dir}/**`] };

      if (plugins !== undefined) {
        packageOverride.plugins = plugins;
      }

      if (jsPlugins !== undefined) {
        packageOverride.jsPlugins = jsPlugins;
      }

      if (rules !== undefined) {
        packageOverride.rules = rules;
      }

      expanded.push(packageOverride);
    }

    for (const override of overrides) {
      expanded.push({
        ...override,
        files: toRootRelative(dir, override.files),
      });
    }

    return expanded;
  });

export const mergeSettings = (
  profiles: PackageLint[]
): OxlintConfig["settings"] | undefined => {
  const merged: NonNullable<OxlintConfig["settings"]> = {};

  for (const profile of profiles) {
    if (profile.settings !== undefined) {
      Object.assign(merged, profile.settings);
    }
  }

  return Object.keys(merged).length === 0 ? undefined : merged;
};
