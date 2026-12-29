// 洛谷 API 访问，加上 payload 形状的归一化

import { CONTENT_HEADERS, PROBLEM_TYPES } from './config.js';

// 构建请求头
function contentHeaders() {
  return Object.assign({}, CONTENT_HEADERS);
}

// 发送 JSON 请求
async function fetchJson(url, options) {
  const opts = options || {};
  const response = await fetch(url, {
    credentials: 'same-origin',
    headers: contentHeaders(),
    signal: opts.signal,
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const text = await response.text();
  const head = text.slice(0, 200).trim().toLowerCase();
  if (head.startsWith('<')) throw new Error('洛谷 returned a HTML page instead of JSON');
  const payload = JSON.parse(text);
  if (payload?.status != null && Number(payload.status) !== 200) {
    throw new Error('洛谷接口异常 ' + payload.status);
  }
  return payload;
}

// 解包 JSON 响应
function listData(payload, key) {
  const source = payload?.data ?? payload?.currentData;
  if (!Array.isArray(source?.[key]?.result)) throw new Error('缺少洛谷列表 ' + key);
  return source;
}

// 读取显示名称
function displayName(record) {
  if (!record) return '';
  return record.name !== undefined && record.name !== null ? record.name : (record.title || '');
}

// 统一处理问题记录
export function normalizeProblem(record) {
  const item = record || {};
  return {
    pid: item.pid || '',
    name: displayName(item),
    difficulty: item.difficulty,
    totalSubmit: item.totalSubmit || 0,
    totalAccepted: item.totalAccepted || 0,
    submitted: item.submitted,
    accepted: item.accepted,
    score: item.score,
    fullScore: item.fullScore,
  };
}

// 统一处理训练记录
export function normalizeTraining(record, acceptedCount) {
  const item = record || {};
  return {
    id: item.id,
    name: displayName(item),
    type: item.type,
    problemCount: item.problemCount || 0,
    markCount: item.markCount || 0,
    createTime: item.createTime || 0,
    accepted: acceptedCount ?? null,
    provider: item.provider ? normalizeUser(item.provider) : null,
  };
}

// 统一处理用户记录
export function normalizeUser(record) {
  const item = record || {};
  const suspended = item.name === '#SUSPENDED#';
  const badge = typeof item.badge === 'string' ? item.badge.trim() : '';
  return {
    uid: item.uid,
    name: suspended ? '封禁用户' : (item.name || ''),
    isBanned: suspended || !!item.isBanned,
    color: item.color || 'Gray',
    ccfLevel: item.ccfLevel,
    xcpcLevel: item.xcpcLevel,
    badge: item.color === 'Cheater' ? '作弊者' : badge || (item.isAdmin ? '管理员' : ''),
    avatar: item.avatar,
  };
}

// 搜索用户
export async function searchUsers(keyword, options) {
  const url = '/api/user/search?keyword=' + encodeURIComponent(keyword);
  const payload = await fetchJson(url, options);
  if (!Array.isArray(payload?.users)) throw new Error('缺少洛谷用户列表');
  const items = payload.users.filter(Boolean).map(normalizeUser);
  return { count: items.length, items, exact: false };
}

// 搜索问题
export async function searchProblems(keyword, options) {
  const opts = options || {};
  const params = new URLSearchParams({
    keyword: keyword,
    page: String(opts.page || 1),
    type: PROBLEM_TYPES,
  });
  const payload = await fetchJson('/problem/list?' + params.toString(), opts);
  const { problems } = listData(payload, 'problems');
  return { count: Number(problems.count) || problems.result.length, items: problems.result.map(normalizeProblem) };
}

async function trainingPage(params, options) {
  const query = new URLSearchParams(params).toString();
  const payload = await fetchJson('/training/list' + (query ? '?' + query : ''), options);
  const data = listData(payload, 'trainings');
  // 官方题单的 acCounts 是稀疏表。整组未通过和游客都可能返回 []，
  // 需结合顶层 user 区分。精选题单的 acCounts 为 null，不提供个人进度。
  const counts = data.acCounts === undefined ? data.acceptedCounts : data.acCounts;
  const hasProgress = counts != null && payload.user !== null &&
    (data.type ?? params.type) !== 'select';
  const items = data.trainings.result.map(record => {
    const accepted = hasProgress ? counts[record.id] ?? (payload.user ? 0 : null) : null;
    return normalizeTraining(record, accepted);
  });
  return { count: Number(data.trainings.count) || items.length, items, type: data.type, categories: data.categories };
}

// 官方分组不支持 keyword。跨页面只复用公开目录，在命中的分组重新读取进度。
const CATALOG_KEY = 'lsaw_official_catalog';
const CATALOG_TTL = 30 * 60 * 1000;
let catalog;
const officialGroups = new Map();

// 重新打开搜索时保留公开标题索引，按需刷新命中分组的个人进度。
export function clearTrainingProgress() {
  officialGroups.clear();
}

function readCatalog() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CATALOG_KEY));
    if (cached?.expires > Date.now() && Array.isArray(cached.groups) && cached.groups.length &&
        cached.groups.every(group => typeof group.key === 'string' && typeof group.name === 'string' &&
          Array.isArray(group.titles) && group.titles.every(item => typeof item.name === 'string'))) return cached;
  } catch { /* 存储不可用时只在当前页面缓存。 */ }
}

function cacheGroup(key, items) {
  officialGroups.set(key, items);
  const group = catalog.groups.find(entry => entry.key === key);
  if (group) group.titles = items.map(({ id, name }) => ({ id, name }));
}

async function searchOfficial(keyword, options) {
  if (!catalog || catalog.expires <= Date.now()) {
    officialGroups.clear();
    catalog = readCatalog();
  }
  if (!catalog) {
    // 默认页同时给出当前分组和完整分组目录，省去一次单独的目录请求。
    const first = await trainingPage({}, options);
    if (!Array.isArray(first.categories) || !first.categories.some(group => group.key === first.type)) {
      throw new Error('缺少官方题单分类');
    }
    const groups = first.categories.filter(group => group.key !== 'select').map(({ key, name }) => ({ key, name }));
    catalog = { groups, expires: Date.now() + CATALOG_TTL };
    cacheGroup(first.type, first.items);
  }

  const word = keyword.trim().toLowerCase();
  const matches = item => String(item.id) === word || item.name.toLowerCase().includes(word);
  const inGroup = group => group.name.toLowerCase().includes(word);
  const groups = catalog.groups.filter(group => !group.titles || inGroup(group) || group.titles.some(matches));
  const pending = groups.filter(group => !officialGroups.has(group.key));
  async function loadGroups() {
    while (pending.length) {
      options.signal?.throwIfAborted();
      const { key } = pending.shift();
      const group = await trainingPage({ type: key }, options);
      if (group.type !== key) {
        catalog.expires = 0;
        try { sessionStorage.removeItem(CATALOG_KEY); } catch { /* 可选缓存 */ }
        throw new Error('题单分类不匹配');
      }
      cacheGroup(key, group.items);
    }
  }
  if (pending.length) {
    // 限制并发，失败时等待另一队列结束，避免与重试重复读取。
    const outcomes = await Promise.allSettled([loadGroups(), loadGroups()]);
    const failed = outcomes.find(outcome => outcome.status === 'rejected');
    if (failed) throw failed.reason;
    try { sessionStorage.setItem(CATALOG_KEY, JSON.stringify(catalog)); } catch { /* 可选缓存 */ }
  }
  const results = new Map();
  for (const group of groups) {
    for (const item of officialGroups.get(group.key)) {
      if (inGroup(group) || matches(item)) results.set(item.id, item);
    }
  }
  return { count: results.size, items: [...results.values()] };
}

export async function searchTrainings(keyword, type, options = {}) {
  if (type === 'official') return searchOfficial(keyword, options);
  const { count, items } = await trainingPage({ keyword, page: options.page || 1, type }, options);
  return { count, items };
}
