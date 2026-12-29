// Zero-dependency test suite for the userscript. `npm test` builds first
// (see the "pretest" script), then runs these assertions:
//   - the bundle is emitted, compiles, and carries a complete userscript header
//   - the difficulty tiers and the submission states keep their colours/icons in
//     sync with the icon set (no silent fallbacks)
//   - the renderers keep emitting one flat row per result, escaped and on one line
// Add a case with check('name', () => { ... }) / assert(...).

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { rejects } from 'node:assert/strict';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE = resolve(ROOT, 'dist', 'luogu-search-anywhere.user.js');
const load = (name) => import(pathToFileURL(resolve(ROOT, 'src', name)).href);

let passed = 0;
const failures = [];

async function check(name, fn) {
  try {
    await fn();
    passed++;
  } catch (error) {
    failures.push({ name, message: error.message });
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(message + ' (got ' + JSON.stringify(actual) + ', want ' + JSON.stringify(expected) + ')');
  }
}

function assertIncludes(haystack, needle, message) {
  if (String(haystack).indexOf(needle) < 0) {
    throw new Error(message + ' (missing ' + JSON.stringify(needle) + ')');
  }
}

function assertExcludes(haystack, needle, message) {
  if (String(haystack).indexOf(needle) >= 0) {
    throw new Error(message + ' (unexpected ' + JSON.stringify(needle) + ')');
  }
}

// ----------------------------------------------------------------- bundle

const bundle = readFileSync(BUNDLE, 'utf8');

await check('bundle compiles', () => {
  new vm.Script(bundle, { filename: 'luogu-search-anywhere.user.js' });
});

await check('bundle header is complete', () => {
  assertIncludes(bundle, '// ==UserScript==', 'metadata block');
  assertIncludes(bundle, '// @name         Luogu Search AnyWhere', 'name');
  const { version } = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));
  assertEqual(bundle.match(/^\/\/ @version\s+(\S+)$/m)?.[1], version, 'version must match package.json');
  assertIncludes(bundle, '// @namespace    https://greasyfork.org/users/829530', 'keep the original script identity');
  assertIncludes(bundle, '// @updateURL    https://update.greasyfork.org/scripts/442416/Luogu%20Search%20AnyWhere.meta.js', 'original update channel');
  assertIncludes(bundle, '// @downloadURL  https://update.greasyfork.org/scripts/442416/Luogu%20Search%20AnyWhere.user.js', 'original download channel');
  assertExcludes(bundle, 'lsawQA=', 'no local testing flag in released script');
  assertIncludes(bundle, '// @match        https://www.luogu.com.cn/*', 'match rule');
  assertIncludes(bundle, '// @grant        none', 'grant');
});

await check('the installable script distributes its Carbon license and local search icon', async () => {
  const license = readFileSync(resolve(ROOT, 'licenses/carbon-icons-LICENSE.txt'), 'utf8');
  assertIncludes(license, 'Copyright 2015 IBM Corp.', 'upstream copyright');
  assertIncludes(license, 'END OF TERMS AND CONDITIONS', 'complete license');
  assertIncludes(bundle, license, 'standalone attribution');
  assertExcludes(bundle, 'fecdn.luogu.com.cn/favicon.ico', 'no external site icon');
  const encoded = bundle.match(/@icon\s+data:image\/svg\+xml;base64,(\S+)/)[1];
  const { icon } = await load('icons.js');
  assertEqual(Buffer.from(encoded, 'base64').toString(), icon('search', { size: 32 }).replace('currentColor', '#0f62fe'), 'script manager icon');
});

await check('bundle keeps every source module', () => {
  const modules = ['src/config.js', 'src/format.js', 'src/icons.js', 'src/results.js',
    'src/api.js', 'src/store.js', 'src/settings.js', 'src/styles.js',
    'src/overlay.js', 'src/fonts.js', 'src/main.js'];
  modules.forEach((name) => assertIncludes(bundle, '---- ' + name, name));
});

await check('bundle drops removed card markup and module syntax', () => {
  assertExcludes(bundle, 'lsaw-card', 'leftover card class');
  assertExcludes(bundle, '.lsaw-meta', 'leftover meta class');
  assert(!/^\s*(import|export)\b/m.test(bundle), 'unresolved import/export statement');
});

await check('IBM Plex Sans SC comes from jsDelivr and swaps in', () => {
  assertIncludes(bundle, 'cdn.jsdelivr.net/npm/@ibm/plex-sans-sc@1.1.0/fonts/split/woff2/hinted/', 'font source');
  assertExcludes(bundle, 'fonts.googleapis.com', 'no Google Fonts (unreachable from mainland China)');
  assertIncludes(bundle, 'font-display: swap', 'subsets must not block the first paint');
  assertIncludes(bundle, '"IBM Plex Sans SC"', 'CJK family is in the panel font stack');
  // The IBM sheet points at its subsets relatively; an injected <style> would
  // resolve those against the page, so they have to be absolutised first.
  assertIncludes(bundle, "'url(\"' + BASE", 'subset urls are rewritten to the CDN');
});

// ------------------------------------------------------- tiers and icons

const { PROBLEM_LEVELS, SEARCH_SCOPES } = await load('config.js');
const { LSAW_CSS } = await load('styles.js');
const { icon, iconNames } = await load('icons.js');

await check('difficulty tiers match the 2026 overhaul', () => {
  assertEqual(PROBLEM_LEVELS.length, 9, 'tier count (0 unrated + 8 tiers)');
  assertEqual(PROBLEM_LEVELS[0].name, '暂无评定', 'tier 0 label');
  assertEqual(PROBLEM_LEVELS[4].name, '普及+/提高−', 'green tier label');
  assertEqual(PROBLEM_LEVELS[5].name, '提高', 'the new cyan tier');
  assertEqual(PROBLEM_LEVELS[8].name, 'NOI/NOI+/CTS', 'black tier label');
});

await check('every tier keeps its own colour', () => {
  const colors = new Set();
  PROBLEM_LEVELS.forEach((level, index) => {
    assertIncludes(LSAW_CSS, '--lsaw-' + level.color + ': var(--lfe-color--' + level.color + ', #', 'tier ' + index + ' colour and fallback');
    colors.add(level.color);
  });
  assertEqual(colors.size, 9, 'distinct colours');
});

await check('icon() renders safely and falls back to a placeholder', () => {
  const svg = icon('search', { size: 20 });
  assertIncludes(svg, 'class="lsaw-icon"', 'class');
  assertIncludes(svg, 'width="20" height="20"', 'size option');
  assertIncludes(svg, 'fill="currentColor"', 'inherits colour');
  assertIncludes(svg, 'aria-hidden="true"', 'decorative');
  assertIncludes(icon('definitely-not-an-icon'), 'M2 2L14 14', 'unknown key falls back');
});

await check('search scopes stay wired to known icons', () => {
  SEARCH_SCOPES.forEach((scope) => {
    assert(iconNames.indexOf(scope.icon) >= 0, 'scope ' + scope.key + ' uses unknown icon ' + scope.icon);
  });
});

const { adjacentScope } = await load('overlay.js');

await check('left and right follow the tab order, wrapping in both directions', () => {
  assertEqual(adjacentScope('all', -1), 'userlist', 'wrap left');
  assertEqual(adjacentScope('userlist', 1), 'all', 'wrap right');
  assertEqual(adjacentScope('problem', 1), 'user', 'next scope');
  assertEqual(adjacentScope('user', -1), 'problem', 'previous scope');
});

await check('scope navigation respects caret movement and selected text', () => {
  const field = (start, end = start) => ({ value: '线段树', selectionStart: start, selectionEnd: end });
  assertEqual(adjacentScope('all', 1, field(1)), null, 'move caret right');
  assertEqual(adjacentScope('all', -1, field(3)), null, 'move caret left');
  assertEqual(adjacentScope('all', 1, field(0, 3)), null, 'collapse selection');
  assertEqual(adjacentScope('all', 1, field(3)), 'problem', 'right past end');
  assertEqual(adjacentScope('all', -1, field(0)), 'userlist', 'left past start');
  assertEqual(adjacentScope('all', -1, field(3), 0), 'userlist', 'first result active');
});

// --------------------------------------------------------------- format

const { escapeHtml, difficultyInfo, submissionInfo, percentColor, compactNumber } = await load('format.js');
const { SUBMISSION_STATES } = await load('config.js');

await check('escapeHtml neutralises markup from the API', () => {
  assertEqual(escapeHtml('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;', 'html escape');
  assertEqual(escapeHtml(null), '', 'null becomes empty');
  assertEqual(escapeHtml("'"), '&#39;', 'single quote');
});

await check('difficultyInfo uses unrated for invalid IDs and supports numeric strings', () => {
  assertEqual(difficultyInfo(-5).name, '暂无评定', 'negative id');
  assertEqual(difficultyInfo(99).name, '暂无评定', 'unknown future tier');
  assertEqual(difficultyInfo(3.5).name, '暂无评定', 'fractional tiers are invalid');
  assertEqual(difficultyInfo('7').name, '省选/NOI−', 'numeric strings are accepted');
  assertEqual(difficultyInfo('hard').name, '暂无评定', 'garbage falls back to 0');
});

await check('submissionInfo distinguishes missing results from explicit submission states', () => {
  assertEqual(submissionInfo({}).label, '未提供提交状态', 'guest response');
  assertEqual(submissionInfo({ submitted: false }).label, '未提交', 'never submitted');
  assertEqual(submissionInfo({ submitted: false, accepted: false }).icon, 'none', 'explicit false');
  assertEqual(submissionInfo({ submitted: true, accepted: false }).icon, 'fail', 'submitted, never accepted');
  assertEqual(submissionInfo({ submitted: true, accepted: true }).icon, 'check', 'accepted');
  assertEqual(submissionInfo({ accepted: true }).icon, 'check', 'accepted alone is enough');
});

await check('every submission state points at a real icon and colour', () => {
  const icons = new Set();
  const colors = new Set();
  Object.keys(SUBMISSION_STATES).forEach((key) => {
    const state = SUBMISSION_STATES[key];
    assert(iconNames.indexOf(state.icon) >= 0, key + ' uses unknown icon ' + state.icon);
    assertExcludes(icon(state.icon), 'M2 2L14 14', key + ' is still a placeholder');
    assertIncludes(LSAW_CSS, '--lsaw-' + state.color + ': #', key + ' colour');
    icons.add(state.icon);
    colors.add(state.color);
  });
  assertEqual(icons.size, 4, 'distinct icons');
  assertEqual(colors.size, 4, 'distinct colours');
});

await check('percentColor interpolates red -> green', () => {
  assertEqual(percentColor(0, 1), 'rgb(231, 76, 60)', 'empty');
  assertEqual(percentColor(1, 1), 'rgb(82, 196, 26)', 'complete');
  assertEqual(percentColor(0, 0), 'rgb(255, 255, 255)', 'fully faded into the g10 layer');
});

await check('compactNumber keeps long counters short', () => {
  assertEqual(compactNumber(9999), '9999', 'below 10000');
  assertEqual(compactNumber(12000), '1.2万', 'ten thousands');
  assertEqual(compactNumber(120000), '12万', 'hundred thousands');
  assertEqual(compactNumber(undefined), '0', 'missing value');
});

// -------------------------------------------------------------- results

const {
  renderProblemCard, renderUserCard, renderTrainingCard,
  renderCluster, renderLoadingState, renderEmptyState, renderIdleState, renderRecentState,
  renderErrorState, renderWidenLinks,
} = await load('results.js');

await check('a problem renders as exactly one flat row', () => {
  const html = renderProblemCard({ pid: 'P1001', name: 'A+B Problem', difficulty: 2, submitted: false });
  assertEqual((html.match(/class="lsaw-row"/g) || []).length, 1, 'row count');
  assertEqual((html.match(/<a /g) || []).length, 1, 'anchor count');
  assertIncludes(html, 'href="/problem/P1001"', 'link');
  assertIncludes(html, 'data-card', 'keyboard navigation hook');
  assertIncludes(html, 'style="color:var(--lsaw-strong)"', 'never submitted -> grey leading glyph');
  assertIncludes(html, icon('none', { size: 16 }), 'leading graphic is the Carbon subtract glyph');
  assertIncludes(html, 'class="lsaw-level" style="--level:var(--lsaw-orange-3)"', 'tier colour drives the difficulty tag');
  assertIncludes(html, 'aria-label="未提交"', 'submission state has a text alternative');
  assertIncludes(html, '>普及−<', 'tier label');
  assertIncludes(html, '>P1001<', 'problem id');
  assertExcludes(html, '<div', 'no card wrapper');
  assertExcludes(html, 'lsaw-card', 'no card class');
});

await check('problem rows present the title before the full problem ID and difficulty', () => {
  const pid = 'AT_code_thanks_festival_14_qualb_a';
  const html = renderProblemCard({ pid, name: '朝食', difficulty: 1 }, 'qualb');
  const fields = ['lsaw-row-icon', 'lsaw-row-label', 'lsaw-pid', 'lsaw-level'];
  const positions = fields.map(field => html.indexOf(field));
  assert(positions.every((pos, i) => pos >= 0 && (!i || pos > positions[i - 1])), 'reading order');
  assertIncludes(html, 'class="lsaw-row-label">朝食</span>', 'title');
  assertIncludes(html, 'title="' + pid + '"', 'full ID on hover');
  assertIncludes(html, 'AT_code_thanks_festival_14_<mark>qualb</mark>_a', 'keep highlighted ID suffix');
  assertIncludes(html, 'href="/problem/' + pid + '"', 'link uses the complete ID');
});

await check('the leading graphic reports the submission state, not the tier', () => {
  const accepted = renderProblemCard({ pid: 'P1', name: 'A', difficulty: 2, submitted: true, accepted: true });
  assertIncludes(accepted, 'style="color:var(--lsaw-success)"', 'accepted -> green');
  assertIncludes(accepted, icon('check', { size: 16 }), 'checkmark--filled glyph');
  const failed = renderProblemCard({ pid: 'P2', name: 'B', difficulty: 2, submitted: true, accepted: false });
  assertIncludes(failed, 'style="color:var(--lsaw-danger)"', 'attempted -> red');
  assertIncludes(failed, icon('fail', { size: 16 }), 'misuse glyph');
  assertExcludes(accepted, 'shapeCircle', 'no difficulty shape left in a problem row');
});

await check('a problem row cannot be broken out of by a hostile name', () => {
  const html = renderProblemCard({ pid: 'P1', name: '<img src=x onerror=alert(1)>', difficulty: 1 });
  assertExcludes(html, '<img', 'tag injected');
  assertIncludes(html, '&lt;img src=x onerror=alert(1)&gt;', 'escaped instead');
});

await check('a user renders as one row with colour and uid', () => {
  const html = renderUserCard({ uid: 42, name: 'tiger', color: 'Purple', ccfLevel: 7, badge: '' });
  assertEqual((html.match(/class="lsaw-row"/g) || []).length, 1, 'row count');
  assertIncludes(html, 'href="/user/42"', 'link');
  assertIncludes(html, 'style="color:var(--lsaw-purple-3)"', 'name colour');
  assertIncludes(html, 'UID 42', 'uid');
  assertIncludes(html, icon('user', { size: 16 }), 'leading icon is the stock user glyph');
});

const { normalizeUser, normalizeTraining, searchProblems, searchUsers, searchTrainings } = await load('api.js');

await check('the balloon highlight stays white regardless of the CCF foreground', () => {
  assertIncludes(icon('xcpc'), 'fill="#fff"', 'white balloon reflection');
  assertExcludes(icon('xcpc'), '--rating-ink', 'independent of seal contrast');
  assertIncludes(icon('ccf'), 'stroke="var(--rating-ink)"', 'theme-aware checkmark');
});

await check('a user and a training author share the same ordered identity', () => {
  const raw = { uid: 1, name: 'A&B', color: 'Purple', badge: '<示例>', isAdmin: true, ccfLevel: 6, xcpcLevel: 8 };
  const training = normalizeTraining({ id: 4, name: '练习', provider: raw });
  for (const html of [renderUserCard(normalizeUser(raw)), renderTrainingCard(training, 'userlist')]) {
    const pieces = ['<strong class="lsaw-name"', 'lsaw-row-badge', 'aria-label="CCF 评级 6"', 'aria-label="XCPC 评级 8"'];
    pieces.forEach((piece, i) => {
      assert(html.indexOf(piece) > (i ? html.indexOf(pieces[i - 1]) : -1), 'order of ' + piece);
      assertEqual(html.split(piece).length, 2, 'only one ' + piece);
    });
    assertIncludes(html, 'A&amp;B', 'escaped name');
    assertIncludes(html, '&lt;示例&gt;', 'escaped badge');
    assertExcludes(html, '管理员', 'explicit badge takes precedence');
    assertIncludes(html, icon('ccf'), 'seal with check');
    assertIncludes(html, icon('xcpc'), 'balloon');
    assertEqual((html.match(/<a /g) || []).length, 1, 'one focus target');
  }
  assertIncludes(LSAW_CSS, '.lsaw-name {\n  font-weight: 700;', 'bold even with highlighted text');
});

await check('CCF and XCPC use the same independent thresholds', () => {
  for (const kind of ['ccf', 'xcpc']) {
    const row = value => renderUserCard(normalizeUser({ name: 'x', [kind + 'Level']: value }));
    for (const value of [undefined, 0, 2, '3px', true, [6], Infinity]) {
      assertExcludes(row(value), 'lsaw-rating', 'no icon below threshold or for invalid values');
    }
    for (const [value, tone] of [[3, 'green'], [5, 'green'], ['6', 'blue'], [7, 'blue'], [8, 'gold'], [9, 'gold']]) {
      assertIncludes(row(value), 'color:var(--lsaw-' + tone + '-3)', 'tone for ' + kind + ' ' + value);
      assertEqual(row(value).split('lsaw-rating').length, 2, 'only one icon');
    }
  }
});

await check('badge priority, suspended names and unknown colors match Luogu', () => {
  assertEqual(normalizeUser({ color: 'Cheater', badge: 'x', isAdmin: true }).badge, '作弊者', 'cheater wins');
  assertEqual(normalizeUser({ badge: null, isAdmin: true }).badge, '管理员', 'admin fallback');
  assertEqual(normalizeUser({ badge: ['x', 'y'] }).badge, '', 'no unexpected badge collections');
  const html = renderUserCard(normalizeUser({ name: '#SUSPENDED#', color: 'constructor' }));
  assertIncludes(html, 'is-banned', 'suspended');
  assertIncludes(html, '封禁用户', 'suspended display name');
  assertIncludes(html, 'var(--lsaw-grey-3)', 'unknown color');
});

await check('missing progress remains distinct from zero', () => {
  const record = { id: 3, problemCount: 10, name: '入门' };
  const guest = renderTrainingCard(normalizeTraining(record), 'official');
  assertIncludes(guest, '>10 题<', 'guest can see the size');
  assertExcludes(guest, ' / 10', 'no invented progress');
  assertExcludes(guest, 'lsaw-pie', 'no empty ring without data');
  assertIncludes(renderTrainingCard(normalizeTraining(record, 0), 'official'), '>0 / 10<', 'explicit zero');
});

await check('a cheater keeps their badge', () => {
  const html = renderUserCard({ uid: 7, name: 'cheat', color: 'Cheater', ccfLevel: 0, badge: '作弊者' });
  assertIncludes(html, 'lsaw-row-badge', 'badge element');
  assertIncludes(html, '作弊者', 'badge text');
});

await check('an official list renders progress as a pie', () => {
  const html = renderTrainingCard(
    { id: 100, name: '入门题单', problemCount: 4, accepted: 2, markCount: 1234 }, 'official');
  assertEqual((html.match(/class="lsaw-row"/g) || []).length, 1, 'row count');
  assertIncludes(html, 'href="/training/100"', 'link');
  assertIncludes(html, 'conic-gradient(', 'pie drawn with a gradient');
  assertIncludes(html, ' 0 50%,', 'half wedge');
  assertIncludes(html, '>2 / 4<', 'progress figures');
  assertIncludes(html, '1,234'.replace(',', ''), 'mark count');
});

await check('a pie never overfills when accepted exceeds the problem count', () => {
  const html = renderTrainingCard(
    { id: 1, name: 'x', problemCount: 4, accepted: 10, markCount: 0 }, 'official');
  assertIncludes(html, 'rgb(82, 196, 26) 0 100%', 'clamped to a full pie');
  assertExcludes(html, '150%', 'overflowing wedge');
});

await check('a user list renders size and author instead of progress', () => {
  const html = renderTrainingCard(
    { id: 9, name: '自建题单', problemCount: 12, accepted: 0, markCount: 3,
      provider: { name: '作者', color: 'Blue', uid: 5 } }, 'userlist');
  assertIncludes(html, '>12 题<', 'problem count');
  assertIncludes(html, '作者', 'author');
  assertIncludes(html, 'is-empty', 'explicit zero -> empty ring');
  assertExcludes(html, 'conic-gradient(', 'no progress wedge');
});

await check('a cluster stays a heading plus its rows', () => {
  const html = renderCluster({
    icon: 'problem', title: '题目', count: 12, viewAll: { href: '/list', label: '查看全部' },
    items: [{ pid: 'P1', name: 'One', difficulty: 0 }], render: renderProblemCard,
  });
  assertEqual((html.match(/class="lsaw-cluster-head"/g) || []).length, 1, 'exactly one heading');
  assertIncludes(html, '查看全部', 'view all action');
  assertIncludes(html, 'class="lsaw-row"', 'row');
});

await check('loading and empty states stay intact', () => {
  assertEqual((renderLoadingState().match(/lsaw-skeleton-row/g) || []).length, 3, 'skeleton rows');
  assertIncludes(renderEmptyState('<b>x</b>'), '&lt;b&gt;x&lt;/b&gt;', 'keyword is escaped');
});

await check('matches are literal, case-insensitive and escaped independently', () => {
  const item = { pid: 'P1001', name: 'A+B <b>a+b</b>', difficulty: 1 };
  const html = renderProblemCard(item, 'a+b');
  assertIncludes(html, '<mark>A+B</mark> &lt;b&gt;<mark>a+b</mark>&lt;/b&gt;', 'literal plus');
  assertExcludes(html, '<b>', 'no raw HTML in highlighted rows');
  assertIncludes(renderProblemCard(item, 'p1001'), '<mark>P1001</mark>', 'matches in identifiers');
  const special = '[${}.*^?()|\\]';
  assertIncludes(renderUserCard({ uid: 1, name: special }, special), '<mark>' + special + '</mark>', 'regex syntax');
  assertIncludes(renderTrainingCard({ name: 'A&B' }, 'official', '&'), 'A<mark>&amp;</mark>B', 'entity boundary');
});

await check('the overview can expand into one category without leaving the panel', () => {
  const html = renderCluster({
    icon: 'problem', title: '题目', count: 11, more: 'problem', keyword: '树',
    items: [{ name: '线段树', pid: 'P3372' }], render: renderProblemCard,
  });
  assertIncludes(html, 'data-more="problem"', 'narrow the search');
  assertIncludes(html, '线段<mark>树</mark>', 'passes the keyword to the row');
  assertIncludes(renderEmptyState('x', true), 'data-more="all"', 'return to all scopes');
  assertIncludes(renderErrorState(), 'data-retry', 'retry a failed request');
});

await check('recent terms and starter searches are usable buttons', () => {
  const html = renderRecentState(['a" b', '<b>']);
  assertIncludes(html, 'data-recent="a&quot; b"', 'escaped attribute');
  assertIncludes(html, 'data-clear-recent', 'clear action');
  assertExcludes(html, '<b>', 'escaped text');
  SEARCH_SCOPES.forEach(({ key }) => assertIncludes(renderIdleState(key), 'data-example=', 'example for ' + key));
});

await check('widen links preserve special characters and both types of training', () => {
  const html = renderWidenLinks('a+b &');
  assertEqual((html.match(/keyword=a%2Bb%20%26/g) || []).length, 2, 'both searchable destinations');
  assertIncludes(html, 'type=all', 'all problem types');
  assertExcludes(html, 'type=official', 'do not send invalid categories');
  assertIncludes(html, 'href="/training/list"', 'browse official categories');
  assertIncludes(html, 'type=select', 'user lists');
});

// -------------------------------------------------------- API contracts

async function withFetch(handler, run) {
  const original = globalThis.fetch;
  globalThis.fetch = async (path, options) => {
    const url = new URL(path, 'https://www.luogu.com.cn');
    assertEqual(options.credentials, 'same-origin', 'preserve existing session');
    assertEqual(options.headers['x-lentille-request'], 'content-only', 'request JSON');
    const value = await handler(url);
    return { ok: true, text: async () => JSON.stringify(value) };
  };
  try { await run(); } finally { globalThis.fetch = original; }
}

await check('signed-in problems display separate submitted and accepted states', async () => {
  const result = [
    { pid: 'P1', submitted: true, accepted: true, fullScore: 100 },
    { pid: 'P2', submitted: true, accepted: false, fullScore: 100 },
    { pid: 'P3', submitted: false, accepted: false, fullScore: 100 },
    { pid: 'P4', submitted: true, accepted: false, fullScore: 100, score: 0 },
  ];
  await withFetch(() => ({ user: { uid: 42 }, data: { problems: { result } } }), async () => {
    const { items } = await searchProblems('P');
    assertEqual(items.map(item => submissionInfo(item).icon).join(','), 'check,fail,none,fail', 'submission states');
    assertIncludes(renderProblemCard(items[3]), 'aria-label="未通过，得分 0 / 100"', 'zero score is meaningful');
    assertExcludes(renderProblemCard(items[1]), '得分', 'fullScore does not imply a score');
  });
});

await check('signed-in official results use sparse counts, including an entirely empty group', async () => {
  const api = await import(pathToFileURL(resolve(ROOT, 'src/api.js')).href + '?progress');
  const categories = [{ key: 'basic', name: '基础' }, { key: 'exam', name: '考试' }];
  let user = { uid: 42 };
  await withFetch(({ searchParams }) => {
    const type = searchParams.get('type') || 'basic';
    const result = type === 'basic'
      ? [{ id: 1, name: '题单一', problemCount: 16 }, { id: 2, name: '题单二', problemCount: 17 }]
      : [{ id: 3, name: '题单三', problemCount: 22 }];
    const acCounts = user && type === 'basic' ? { 1: 7 } : [];
    return { user, data: { type, categories, acCounts, trainings: { result } } };
  }, async () => {
    const { items } = await api.searchTrainings('题单', 'official');
    assertEqual(items[0].accepted, 7, 'present ID');
    assertEqual(items[1].accepted, 0, 'missing ID in sparse map');
    assertEqual(items[2].accepted, 0, 'empty group with signed-in user');
    assertIncludes(renderTrainingCard(items[2], 'official'), '>0 / 22<', 'render zero progress');
    user = null;
    api.clearTrainingProgress();
    const guest = await api.searchTrainings('题单', 'official');
    assert(guest.items.every(item => item.accepted === null), 'guest should not receive stale or invented counts');
  });
});

await check('selected lists do not imply zero progress even when signed in', async () => {
  const data = { type: 'select', trainings: { result: [{ id: 6, problemCount: 17 }] }, acCounts: null };
  await withFetch(() => ({ user: { uid: 42 }, data }), async () => {
    const { items } = await searchTrainings('树', 'select');
    assertEqual(items[0].accepted, null, 'explicit null means unavailable');
    assertExcludes(renderTrainingCard(items[0], 'userlist'), 'lsaw-pie', 'do not show progress');
  });
});

await check('current user, problem and selected list payloads', async () => {
  const user = { uid: 86625, name: 'Limit', color: 'Orange', ccfLevel: 7, xcpcLevel: 8 };
  await withFetch(({ pathname, searchParams }) => {
    assertEqual(searchParams.get('keyword'), 'A+B & 树', 'literal search term');
    if (pathname === '/api/user/search') return { users: [null, user] };
    if (pathname === '/problem/list') {
      assertEqual(searchParams.get('type'), 'all', 'problem scope');
      return { status: 200, data: { problems: { count: 17, result: [{ pid: 'P3372', difficulty: 4 }] } } };
    }
    assertEqual(searchParams.get('type'), 'select', 'search curated lists');
    return { status: 200, data: { trainings: { count: 1, result: [{ id: 4, provider: user }] }, acCounts: [] } };
  }, async () => {
    const keyword = 'A+B & 树';
    const users = await searchUsers(keyword);
    assertEqual(users.items[0].xcpcLevel, 8, 'xcpcLevel preserved');
    const problems = await searchProblems(keyword);
    assertEqual(problems.count, 17, 'use total, not returned rows');
    assertEqual(submissionInfo(problems.items[0]).icon, 'problem', 'anonymous status');
    const lists = await searchTrainings(keyword, 'select');
    assertEqual(lists.items[0].provider.ccfLevel, 7, 'provider normalized');
    assertEqual(lists.items[0].accepted, null, 'missing progress');
  });
});

await check('official groups are searched locally and read only once', async () => {
  const categories = [{ key: 'base', name: '基础篇' }, { key: 'book.part2', name: '进阶篇' }];
  const titles = { base: ['二叉树', '图论'], 'book.part2': ['线段树', '动态规划'] };
  let calls = 0;
  await withFetch(({ searchParams }) => {
    calls++;
    assertEqual(searchParams.has('keyword'), false, 'server ignores keywords for official groups');
    const type = searchParams.get('type') || 'base';
    const result = titles[type].map((name, i) => ({ id: (type === 'base' ? 100 : 200) + i, name, type: 1 }));
    return { data: { type, categories, trainings: { count: 2, result }, acCounts: { 100: 0, 200: 9 } } };
  }, async () => {
    const matches = await searchTrainings('树', 'official');
    assertEqual(matches.items.map(x => x.name).join(','), '二叉树,线段树', 'titles across groups');
    assertEqual(matches.items[0].accepted, 0, 'explicit zero preserved');
    assertEqual(matches.items[1].accepted, 9, 'per-group progress');
    assertEqual((await searchTrainings('进阶篇', 'official')).count, 2, 'category');
    assertEqual((await searchTrainings('201', 'official')).items[0].name, '动态规划', 'exact id');
    assertEqual((await searchTrainings('NO_MATCH', 'official')).count, 0, 'no unrelated results');
    assertEqual(calls, 2, 'one request per group');
  });
});

await check('session storage contains only public official titles and skips unrelated requests on navigation', async () => {
  let raw;
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: { getItem: () => raw, setItem: (_, data) => { raw = data; } },
  });
  try {
    const url = pathToFileURL(resolve(ROOT, 'src/api.js')).href;
    const categories = [{ key: 'basic', name: '基础' }, { key: 'advanced', name: '进阶' }];
    let calls = 0;
    await withFetch(({ searchParams }) => {
      calls++;
      const type = searchParams.get('type') || 'basic';
      const result = [{ id: 10, name: type === 'basic' ? '递归' : '线段树', provider: { name: '作者' } }];
      return { data: { type, categories, trainings: { result }, acCounts: { 10: calls } } };
    }, async () => {
      const first = await import(url + '?page=first');
      await first.searchTrainings('树', 'official');
      assertEqual(calls, 2, 'first visit loads the directory');
      assertEqual(JSON.parse(raw).groups.length, 2, 'both groups cached');
      assertExcludes(raw, 'accepted', 'no saved progress');
      assertExcludes(raw, '作者', 'no saved provider');
      const second = await import(url + '?page=second');
      await second.searchTrainings('not present', 'official');
      assertEqual(calls, 2, 'no fetch when there is no match');
      const found = await second.searchTrainings('线段树', 'official');
      assertEqual(calls, 3, 'refresh only the matching group');
      assertEqual(found.items[0].accepted, 3, 'new page reads fresh progress');
    });
  } finally {
    if (previous) Object.defineProperty(globalThis, 'sessionStorage', previous);
    else delete globalThis.sessionStorage;
  }
});

await check('API errors and invalid payloads are retryable, empty lists are valid', async () => {
  await withFetch(() => ({ status: 503, data: { problems: { result: [] } } }), async () => {
    await rejects(searchProblems('树'), /503/);
  });
  await withFetch(() => ({}), async () => {
    await rejects(searchUsers('x'), /用户列表/);
    await rejects(searchProblems('x'), /problems/);
    await rejects(searchTrainings('x', 'select'), /trainings/);
  });
  await withFetch(() => ({ users: [], currentData: { problems: { count: 0, result: [] } } }), async () => {
    assertEqual((await searchUsers('NONE')).count, 0, 'empty user list');
    assertEqual((await searchProblems('NONE')).count, 0, 'legacy list still supported');
  });
});

// --------------------------------------------------------------- summary

if (failures.length) {
  console.log('');
  failures.forEach((failure) => console.log('FAIL  ' + failure.name + '\n      ' + failure.message));
  console.log('');
}
console.log((failures.length ? 'FAILED' : 'PASS') + '  ' + passed + '/' + (passed + failures.length) + ' checks');

process.exit(failures.length ? 1 : 0);
