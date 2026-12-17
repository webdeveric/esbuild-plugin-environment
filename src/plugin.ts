import { definePlugin } from 'esbuild-plugin-define';

import type { Plugin } from 'esbuild';

export const PLUGIN_NAME = 'environment-plugin';

export type EnvKey = string;

export type EnvDefaultValue = string | number | boolean | bigint | undefined | null;

export type EnvRecord = Record<EnvKey, EnvDefaultValue>;

/**
 * @internal
 */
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

/**
 * Create an esbuild plugin that replaces `process.env.KEY` expressions with string literals.
 *
 * Each argument can be a `process.env` key, an array of keys, or an object mapping keys to default values.
 * If the environment variable is set, its value is used. Otherwise, the default value is used.
 * Keys without a default value default to an empty string. All values are converted to strings.
 *
 * @example
 * ```ts
 * environmentPlugin('NODE_ENV', ['npm_package_name', 'npm_package_version'], {
 *   API_URL: 'http://localhost:3000',
 *   DEBUG: false,
 * });
 * ```
 */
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
