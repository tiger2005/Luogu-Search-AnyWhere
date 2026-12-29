// Optional upstream verification with a local copy of @carbon/icons.
// Usage: node test/carbon.mjs /path/to/extracted/package
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { strict as assert } from 'node:assert';
import { icon, iconNames } from '../src/icons.js';

const path = process.argv[2];
if (!path) throw new Error('Pass the extracted directory of @carbon/icons 11.90.0');
const upstream = file => readFileSync(resolve(path, file), 'utf8');
const local = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const pkg = JSON.parse(upstream('package.json'));
assert.equal(pkg.name, '@carbon/icons');
assert.equal(pkg.version, '11.90.0');
assert.equal(pkg.license, 'Apache-2.0');
assert.equal(local('licenses/carbon-icons-LICENSE.txt'), upstream('LICENSE'));

function geometry(svg) {
  const [, box, content] = svg.match(/<svg [^>]*viewBox="([^"]+)"[^>]*>([\s\S]*?)<\/svg>/);
  return [box, content];
}

const entries = [...local('src/icons.js').matchAll(/^  (\w+): .*\/\/ ([\w-]+) @(\d+)px$/gm)];
for (const [, key, name, size] of entries) {
  assert.deepEqual(geometry(icon(key)), geometry(upstream(`svg/${size}/${name}.svg`)), key);
}
const declared = entries.map(match => match[1]);
assert.deepEqual(iconNames.filter(key => !declared.includes(key)).sort(), ['ccf', 'xcpc']);

const toolbar = [...local('preview/index.html').matchAll(/<svg [^>]+>[\s\S]*?<\/svg>/g)];
const expected = ['16/search', '32/moon', '32/sun', '32/screen', '32/mobile'];
assert.equal(toolbar.length, expected.length);
for (const [i, name] of expected.entries()) {
  assert.deepEqual(geometry(toolbar[i][0]), geometry(upstream(`svg/${name}.svg`)), name);
}
console.log(`Verified ${entries.length} userscript and ${toolbar.length} preview icons and the @carbon/icons license.`);
