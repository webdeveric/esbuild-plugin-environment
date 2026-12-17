import { definePlugin } from 'esbuild-plugin-define';

import type { Plugin } from 'esbuild';

export const PLUGIN_NAME = 'environment-plugin';

export type EnvKey = string;

export type EnvDefaultValue = string | number | boolean | bigint | undefined | null;

export type EnvRecord = Record<EnvKey, EnvDefaultValue>;

export function getEnvEntries(data: (EnvKey | EnvKey[] | EnvRecord)[]): [EnvKey, string][] {
  return data
    .flatMap((item): [EnvKey, EnvDefaultValue][] => {
      if (Array.isArray(item)) {
        return item.map((key) => [key, '']);
      }

      if (item && typeof item === 'object') {
        return Object.entries(item);
      }

      return [[item, '']];
    })
    .map(([key, defaultValue]): [EnvKey, string] => [key, String(process.env[key] ?? defaultValue)]);
}

export const environmentPlugin = (...data: (EnvKey | EnvKey[] | EnvRecord)[]): Plugin => ({
  name: PLUGIN_NAME,
  async setup(build) {
    await definePlugin({
      process: {
        env: Object.fromEntries(getEnvEntries(data)),
      },
    }).setup(build);
  },
});
