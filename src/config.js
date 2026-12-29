// 在 localStorage 中存储的键名
export const STORAGE_KEY_SETTINGS = 'lsaw_settings';
export const STORAGE_KEY_RECENT = 'lsaw_recent';

// 切换搜索面板的快捷键
export const TOGGLE_SHORTCUT_KEY = ';';
export const RECENT_LIMIT = 8;
export const PREVIEW_LIMIT = 3;

// 默认设置
export const SETTINGS_DEFAULTS = {
  problemDisplayNumber: 20,
  listDisplayNumber: 10,
  rememberSearches: true,
  openInNewTab: true,
};

// 搜索范围
export const SEARCH_SCOPES = [
  { key: 'all', label: '全部', icon: 'search', hint: '搜索题号、题名、用户或题单', examples: ['P1001', '线段树', 'kkksc03'] },
  { key: 'problem', label: '题目', icon: 'problem', hint: '搜索题号或题名', examples: ['P1001', '最短路', '背包'] },
  { key: 'user', label: '用户', icon: 'user', hint: '搜索用户名或 UID', examples: ['kkksc03', 'Limit'] },
  { key: 'official', label: '官方题单', icon: 'official', hint: '搜索官方题单', examples: ['动态规划', '数据结构', '图论'] },
  { key: 'userlist', label: '用户题单', icon: 'userlist', hint: '搜索精选用户题单', examples: ['线段树', '背包', '树上算法'] },
];

// /_lfe/config → ProblemDifficulty，按 id 排列。颜色沿用洛谷的主题令牌。
export const PROBLEM_LEVELS = [
  { name: '暂无评定', color: 'grey-3' },
  { name: '入门', color: 'pink-3' },
  { name: '普及−', color: 'orange-3' },
  { name: '普及', color: 'gold-3' },
  { name: '普及+/提高−', color: 'green-3' },
  { name: '提高', color: 'cyan-3' },
  { name: '提高+/省选−', color: 'blue-3' },
  { name: '省选/NOI−', color: 'purple-3' },
  { name: 'NOI/NOI+/CTS', color: 'lapis-4' },
];

// 提交状态
export const SUBMISSION_STATES = {
  unknown: { color: 'subtle', icon: 'problem', label: '未提供提交状态' },
  none: { color: 'strong', icon: 'none', label: '未提交' },
  failed: { color: 'danger', icon: 'fail', label: '未通过' },
  accepted: { color: 'success', icon: 'check', label: '已通过' },
};

// 用户颜色
export const USER_COLORS = {
  Gray: 'grey-3',
  Red: 'pink-3',
  Orange: 'orange-3',
  Green: 'green-3',
  Blue: 'blue-3',
  Purple: 'purple-3',
  Cheater: 'yellow-4',
};

// 题目类型，用于筛选题目
export const PROBLEM_TYPES = 'all';

// 服务器响应头
export const CONTENT_HEADERS = {
  'x-luogu-type': 'content-only',
  'x-lentille-request': 'content-only',
  'Accept': 'application/json, text/plain, */*',
};
