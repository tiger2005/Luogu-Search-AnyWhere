// Each scene runs the actual userscript with local fixtures and isolated storage.
const params = new URLSearchParams(location.search);
const scene = params.get('scene');
const guest = scene === 'guest' || scene === 'levels';
document.documentElement.dataset.lcolorTheme = params.get('theme') === 'dark' ? 'dark' : 'light';
window.addEventListener('message', event => {
  if (event.source !== parent || !['light', 'dark'].includes(event.data)) return;
  document.documentElement.dataset.lcolorTheme = event.data;
});
const storage = new Map();
if (scene === 'recent' || scene === 'settings') {
  storage.set('lsaw_recent', JSON.stringify(['线段树', 'P1001', '动态规划', 'kkksc03', '最短路']));
}
Object.defineProperty(window, 'localStorage', {
  value: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
});
const session = new Map();
Object.defineProperty(window, 'sessionStorage', {
  value: {
    getItem: key => session.get(key),
    setItem: (key, value) => session.set(key, value),
    removeItem: key => session.delete(key),
  },
});

const problems = [
  ['P3374', '【模板】树状数组 1', 4, 2],
  ['P3372', '【模板】线段树 1', 4, 1],
  ['P3366', '【模板】最小生成树', 3, 0],
  ['P3373', '【模板】线段树 2', 4, 2],
  ['P3384', '【模板】重链剖分 / 树链剖分', 6, 0],
  ['P3919', '【模板】可持久化线段树 1（可持久化数组）', 6, 1],
  ['P3808', 'AC 自动机（简单版）', 6, 0],
  ['P1001', 'A+B Problem', 1, 2],
  ['P4779', '【模板】单源最短路径（标准版）', 3, 2],
  ['P1048', '[NOIP 2005 普及组] 采药', 2, 2],
  ['P1757', '通天之分组背包', 2, 0],
  ['P1352', '没有上司的舞会', 3, 0],
].map(([pid, name, difficulty, state]) => ({
  pid, name, difficulty, fullScore: 100,
  ...guest ? {} : { submitted: state > 0, accepted: state === 2 },
}));

const levels = [
  ['P0000', '示例题目 · 等待评级'],
  ['P1001', 'A+B Problem'],
  ['P1048', '[NOIP 2005 普及组] 采药'],
  ['P3378', '【模板】堆'],
  ['P3372', '【模板】线段树 1'],
  ['P3805', '【模板】Manacher'],
  ['P5632', '【模板】Stoer-Wagner'],
  ['P4718', '【模板】Pollard-Rho'],
  ['P6656', '【模板】Runs'],
].map(([pid, name], difficulty) => ({ pid, name, difficulty }));

const mixed = [
  { pid: 'P3372', name: '【模板】线段树 1', difficulty: 4 },
  { pid: 'AT_jsc2021_d', name: 'Nowhere P', difficulty: 3 },
  { pid: 'CF1225C', name: 'p-binary', difficulty: 4 },
  { pid: 'AT_birthday0410_x', name: 'この問題はほんとうにひどい問題であるため，できれば先に他の問題のほうをお楽しみいただければと思っておりまして，ですので他の問題を通し終えて暇になり，かつその暇を', difficulty: 8 },
  { pid: 'AT_code_thanks_festival_14_qualb_a', name: '朝食', difficulty: 1 },
  { pid: 'AT_ttpc2019_i', name: 'I hate P', difficulty: 0 },
  { pid: 'UVA10622', name: '完全P次方数 Perfect P-th Powers', difficulty: 4 },
  { pid: 'P6142', name: '[USACO20FEB] Delegation P', difficulty: 5 },
];

const users = [
  { uid: 18246, name: '一棵线段树', color: 'Purple', badge: '出题人', ccfLevel: 6, xcpcLevel: 8 },
  { uid: 1, name: 'kkksc03', color: 'Purple', badge: '吉祥物', isAdmin: true, ccfLevel: 6 },
  { uid: 86625, name: 'Limit', color: 'Orange', ccfLevel: 7, xcpcLevel: 8 },
  { uid: 9231, name: '小队长', color: 'Red', badge: '志愿者', ccfLevel: 8, xcpcLevel: 7 },
  { uid: 9232, name: '蓝队训练营', color: 'Blue', isAdmin: true, ccfLevel: 5 },
  { uid: 9233, name: '组队打比赛', color: 'Green', xcpcLevel: 3 },
  { uid: 9234, name: '队伍集合', color: 'Orange', ccfLevel: 6, xcpcLevel: 8 },
  { uid: 9235, name: '预备队员', color: 'Gray', ccfLevel: 1, xcpcLevel: 0 },
];

const official = [
  { id: 100, name: '数据结构进阶 · 树状数组与线段树', problemCount: 24, markCount: 1628 },
  { id: 101, name: '算法入门 · 动态规划', problemCount: 36, markCount: 1204 },
  { id: 102, name: '图论基础 · 最短路', problemCount: 20, markCount: 540 },
];

const lists = [
  { id: 200, name: '从零开始学树上算法', problemCount: 18, provider: users[2] },
  { id: 201, name: '线段树专题训练', problemCount: 32, provider: users[1] },
  { id: 202, name: '动态规划与背包问题', problemCount: 12, provider: users[2] },
];

// 只模拟接口结构，进度为示例数据。205 在 acCounts 中没有键。
const progressExamples = [
  { id: 205, name: '【数据结构2-1】二叉堆与树状数组', problemCount: 17, markCount: 1180 },
  { id: 206, name: '【数据结构2-2】线段树', problemCount: 16, markCount: 2464 },
  { id: 207, name: '【图论2-1】树', problemCount: 22, markCount: 1333 },
];

const responses = new Map();
window.fetch = async function (url, options) {
  if (!url.startsWith('/')) return { ok: false }; // The preview works without CDN fonts.
  const { pathname, searchParams } = new URL(url, 'https://www.luogu.com.cn');
  const word = (searchParams.get('keyword') || '').toLowerCase();
  const type = searchParams.get('type') || 'srqc-jc';
  const attempt = responses.get(url) || 0;
  responses.set(url, attempt + 1);
  const fail = scene === 'error' || (scene === 'partial' && pathname === '/api/user/search');
  const delay = scene === 'loading' && !attempt && word === '树' ? 8000 : 160;
  await new Promise(resolve => setTimeout(resolve, delay));
  if (options.signal.aborted) throw new Error('aborted');
  if (fail && !attempt && (word === '树' || pathname === '/training/list')) return { ok: false, status: 503 };

  const filter = list => list.filter(item => [item.pid, item.name, item.uid].some(value =>
    value != null && String(value).toLowerCase().includes(word)));
  const page = result => ({ count: result.length, result });
  let payload;
  if (pathname === '/api/user/search') payload = { users: filter(users) };
  if (pathname === '/problem/list') {
    const source = { levels, mixed }[scene] || problems;
    payload = { data: { problems: page(filter(source)) } };
  }
  if (pathname === '/training/list') {
    const categories = [{ key: 'srqc-jc', name: '深入浅出基础篇' }];
    const showProgress = scene === 'progress' || scene === 'guest';
    const result = type === 'select' ? filter(lists) : showProgress ? progressExamples : official;
    const counts = showProgress ? { 206: 7, 207: 22 } : { 100: 16, 101: 7, 102: 4 };
    const acCounts = type === 'select' ? null : guest ? [] : counts;
    payload = { data: { type, categories, trainings: page(result), acCounts } };
  }
  if (payload?.data) payload.user = guest ? null : { uid: 99999 };
  return { ok: true, text: async () => JSON.stringify(payload) };
};

window.addEventListener('DOMContentLoaded', async () => {
  if (location.protocol === 'file:') {
    // Double-click preview/index.html to review the most recent build.
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.onload = resolve;
      script.onerror = reject;
      script.src = '../dist/luogu-search-anywhere.user.js';
      document.head.append(script);
    });
  } else {
    await import('../src/main.js');
  }

  const root = document.querySelector('#lsaw-root').shadowRoot;
  const modal = root.querySelector('dialog');
  const instructions = document.querySelector('main');
  const output = document.querySelector('output');
  const sync = () => { instructions.hidden = modal.open; };
  new MutationObserver(sync).observe(modal, { attributes: true, attributeFilter: ['open'] });

  // In preview mode, selecting a link shows its destination without leaving the demo.
  let timer;
  function showDestination(href) {
    modal.append(output);
    output.hidden = false;
    output.textContent = '预览链接  ' + decodeURIComponent(href);
    clearTimeout(timer);
    timer = setTimeout(() => { output.hidden = true; }, 2200);
  }
  window.open = showDestination;
  root.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    showDestination(link.getAttribute('href'));
  });
  modal.addEventListener('close', () => { output.hidden = true; });
  if (scene === 'launcher') { sync(); return; }
  root.querySelector('.lsaw-entrance').click();
  if (scene === 'settings') root.querySelector('[data-open-settings]').click();
  if (['idle', 'recent', 'settings'].includes(scene)) return;
  if (['problems', 'levels', 'mixed'].includes(scene)) root.querySelector('[data-scope="problem"]').click();
  if (scene === 'people') root.querySelector('[data-scope="user"]').click();
  const input = root.querySelector('.lsaw-input');
  input.value = { empty: 'P000000', levels: 'P', mixed: '1', people: '队' }[scene] || '树';
  input.dispatchEvent(new Event('input'));
});
