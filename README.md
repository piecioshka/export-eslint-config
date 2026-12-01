# export-eslint-config

[![cli-available](https://badgen.net/static/cli/available/?icon=terminal)](#cli)
[![node version](https://img.shields.io/node/v/export-eslint-config.svg)](https://www.npmjs.com/package/export-eslint-config)
[![npm version](https://badge.fury.io/js/export-eslint-config.svg)](https://badge.fury.io/js/export-eslint-config)
[![downloads count](https://img.shields.io/npm/dt/export-eslint-config.svg)](https://www.npmjs.com/package/export-eslint-config)
[![size](https://packagephobia.com/badge?p=export-eslint-config)](https://packagephobia.com/result?p=export-eslint-config)
[![license](https://img.shields.io/npm/l/export-eslint-config.svg)](https://piecioshka.mit-license.org)
[![github-ci](https://github.com/piecioshka/export-eslint-config/actions/workflows/ci.yml/badge.svg)](https://github.com/piecioshka/export-eslint-config/actions/workflows/ci.yml)

🔨 Export any `eslint-config-*` project to default ESLint config file `.eslintrc`

![](demo/export-eslint-config.gif)

## Usage

Installation:

```bash
npm install -g export-eslint-config
```

```bash
npm install eslint-config-piecioshka
export-eslint-config piecioshka
# reads "eslint-config-piecioshka" from ./node_modules and writes ./.eslintrc (plain JSON)
```

Options:

- `-f, --force` - overwrite an existing `.eslintrc` (without it the command refuses and exits with code 2)
- `-h, --help` - show help
- `-v, --version` - show version

Exit codes: `0` success, `1` the `eslint-config-<suffix>` package is not installed, `2` invalid usage or `.eslintrc` already exists.

> [!NOTE]
> The output is the package object serialized with `JSON.stringify`: `extends` and `plugins` are not expanded, and values that are not JSON (functions, RegExp) are dropped. To see the fully resolved config, use ESLint itself: `npx eslint --print-config <file>`.

> [!WARNING]
> The `.eslintrc` format is deprecated in ESLint 9 (which uses `eslint.config.js` "flat config" by default) and removed in ESLint 10.

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026
