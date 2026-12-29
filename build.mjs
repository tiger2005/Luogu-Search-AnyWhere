#!/usr/bin/env node

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { icon } from './src/icons.js';

// 项目根目录
const ROOT = dirname(fileURLToPath(import.meta.url));
const { version, description } = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));

// 源代码目录
const SRC_DIR = resolve(ROOT, 'src');

// 入口模块
const ENTRY = resolve(SRC_DIR, 'main.js');

// 输出文件
const OUT_DIR = resolve(ROOT, 'dist');
mkdirSync(OUT_DIR, { recursive: true });
const OUT_FILE = resolve(OUT_DIR, 'luogu-search-anywhere.user.js');

// 匹配所有 import 语句
const IMPORT_RE = /^\s*import\s+(?:[\s\S]*?from\s+)?['"]([^'"]+)['"]\s*;?\s*$/gm;

// Use the same Carbon search glyph in the script manager. Distribute the
// complete upstream license with the single-file installation, too.
const SCRIPT_ICON = icon('search', { size: 32 }).replace('currentColor', '#0f62fe');
const SCRIPT_LICENSE = readFileSync(resolve(ROOT, 'LICENSE'), 'utf8');
const ICON_LICENSE = readFileSync(resolve(ROOT, 'licenses/carbon-icons-LICENSE.txt'), 'utf8');

// 油猴插件需要提供的元数据
const HEADER = `// ==UserScript==
// @name         Luogu Search AnyWhere
// @namespace    https://greasyfork.org/users/829530
// @version      ${version}
// @description  ${description}
// @author       tiger2005
// @homepageURL  https://github.com/tiger2005/Luogu-Search-AnyWhere
// @supportURL   https://github.com/tiger2005/Luogu-Search-AnyWhere/issues
// @match        https://www.luogu.com.cn/*
// @icon         data:image/svg+xml;base64,${Buffer.from(SCRIPT_ICON).toString('base64')}
// @grant        none
// @license      MIT
// @downloadURL  https://update.greasyfork.org/scripts/442416/Luogu%20Search%20AnyWhere.user.js
// @updateURL    https://update.greasyfork.org/scripts/442416/Luogu%20Search%20AnyWhere.meta.js
// ==/UserScript==`;

// 相对路径转换
const REL = (file) => relative(ROOT, file).replace(/\\/g, '/');

// 转换模块代码
function transform(code, file) {
  // 不应该使用 export 和 default
  if (/^\s*export\s+default\b/m.test(code)) {
    throw new Error('default exports are not supported: ' + REL(file));
  }

  // 移除所有非必要信息
  const out = code
    .replace(IMPORT_RE, '')
    .replace(/^export\s*\{[^}]*\}\s*;?\s*$/gm, '')
    .replace(/^export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, '')
    .replace(/\n{3,}/g, '\n\n');

  const leftover = out.split('\n').findIndex((line) => /^\s*(import|export)\b/.test(line));
  if (leftover >= 0) {
    throw new Error('unresolved module syntax at ' + REL(file) + ':' + (leftover + 1) +
      ' -> ' + out.split('\n')[leftover].trim());
  }
  return out.trim();
}

const order = [];
const seen = new Set();

// 递归遍历模块依赖图
function visit(file) {
  if (seen.has(file)) return;
  seen.add(file);
  if (!existsSync(file)) throw new Error('missing module: ' + REL(file));
  const code = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

  // 确认代码中所有 import 语句，得到依赖的模块
  for (const match of code.matchAll(IMPORT_RE)) {
    const spec = match[1];
    if (!spec.startsWith('.')) {
      throw new Error('external import "' + spec + '" in ' + REL(file) + ' is not supported');
    }
    visit(resolve(dirname(file), spec));
  }
  order.push({ file: file, code: code });
}

visit(ENTRY);

const parts = order.map((mod) =>
  '// ---------------------------------------------------------------- ' + REL(mod.file) + '\n' + transform(mod.code, mod.file)
);

const bundle = [
  HEADER,
  '',
  '(function () {',
  "  'use strict';",
  '',
  parts.join('\n\n'),
  '',
  '})();',
  '',
  '/*',
  SCRIPT_LICENSE,
  '*/',
  '',
  '/* @carbon/icons 11.90.0 — Copyright 2015 IBM Corp.',
  ' * Adapted SVG wrappers and names. The following license applies to Carbon icons.',
  ICON_LICENSE,
  '*/',
  '',
].join('\n');

mkdirSync(dirname(OUT_FILE), { recursive: true });
writeFileSync(OUT_FILE, bundle);

console.log('bundled ' + order.length + ' modules -> ' + REL(OUT_FILE) + ' (' + Buffer.byteLength(bundle) + ' bytes)');
