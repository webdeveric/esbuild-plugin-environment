# `esbuild-plugin-environment`

[![Build Status](https://github.com/webdeveric/esbuild-plugin-environment/workflows/Node.js%20CI/badge.svg)](https://github.com/webdeveric/esbuild-plugin-environment/actions)

## Install

```sh
pnpm add esbuild-plugin-environment -D
```

```sh
npm install esbuild-plugin-environment -D
```

```sh
yarn add esbuild-plugin-environment -D
```

## Usage

Add the plugin to your esbuild `plugins`.

Example `build.mjs` file:

```js
import { build } from 'esbuild';
import { environmentPlugin } from 'esbuild-plugin-environment';

/** @satisfies {import('esbuild').BuildOptions} */
const options = {
  entryPoints: ['./src/main.ts'],
  outdir: './dist',
  platform: 'node',
  target: `node${process.versions.node}`,
  bundle: true,
  format: 'esm',
  outExtension: {
    '.js': '.mjs',
  },
  packages: 'external',
  plugins: [
    environmentPlugin(['npm_package_name', 'npm_package_version']),
    environmentPlugin({
      example: 'default value',
    }),
  ],
};

await build(options);
```

## API

### `environmentPlugin(...data)`

Creates an esbuild plugin that replaces `process.env.KEY` expressions in your code with string literals.

Each argument can be:

- A string: a `process.env` key.
- An array of `process.env` keys.
- An object mapping `process.env` keys to default values.

You can mix argument types in a single call:

```js
environmentPlugin('NODE_ENV', ['npm_package_name', 'npm_package_version'], {
  API_URL: 'http://localhost:3000',
  DEBUG: false,
});
```

Values are resolved as follows:

- If the environment variable is set, its value is used.
- Otherwise, the default value is used. Keys given as strings or in arrays default to an empty string.
- All values are converted to strings, so `false` becomes `"false"` and `null` becomes `"null"`.
