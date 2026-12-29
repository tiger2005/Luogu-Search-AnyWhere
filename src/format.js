// 用于格式化数据的辅助函数

import { PROBLEM_LEVELS, SUBMISSION_STATES, USER_COLORS } from './config.js';

const ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

// 对 HTML 字符串进行转义
export function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);
}

// 格式化日期
export function formatDate(seconds, pattern) {
  const date = new Date(seconds * 1000);
  if (isNaN(date.getTime())) return '';
  const pad = (value, len) => ('00' + value).slice(-Math.max(len, 2));
  const parts = {
    yyyy: String(date.getFullYear()),
    MM: pad(date.getMonth() + 1),
    dd: pad(date.getDate()),
    hh: pad(date.getHours()),
    mm: pad(date.getMinutes()),
    ss: pad(date.getSeconds()),
  };
  return pattern.replace(/yyyy|MM|dd|hh|mm|ss/g, (token) => parts[token]);
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// 百分比颜色
export function percentColor(ratio, opacity) {
  const x = clamp(Number(ratio) || 0, 0, 1);
  const opa = clamp(Number(opacity) === undefined ? 1 : Number(opacity), 0, 1);
  let r = 231 + (82 - 231) * x;
  let g = 76 + (196 - 76) * x;
  let b = 60 + (26 - 60) * x;
  r += (255 - r) * (1 - opa);
  g += (255 - g) * (1 - opa);
  b += (255 - b) * (1 - opa);
  return 'rgb(' + Math.floor(r) + ', ' + Math.floor(g) + ', ' + Math.floor(b) + ')';
}

// 用户颜色
export function userColor(color) {
  return Object.hasOwn(USER_COLORS, color) ? USER_COLORS[color] : USER_COLORS.Gray;
}

// 问题难度
export function difficultyInfo(value) {
  const index = typeof value === 'string' ? Number(value) : value;
  return Number.isInteger(index) && PROBLEM_LEVELS[index] || PROBLEM_LEVELS[0];
}

// 提交状态
export function submissionInfo(problem) {
  const item = problem || {};
  if (item.submitted === false) return SUBMISSION_STATES.none;
  if (item.accepted === true) return SUBMISSION_STATES.accepted;
  if (item.submitted !== true) return SUBMISSION_STATES.unknown;
  if (Number.isFinite(item.score)) {
    const total = Number.isFinite(item.fullScore) ? ' / ' + item.fullScore : '';
    return { ...SUBMISSION_STATES.failed, label: '未通过，得分 ' + item.score + total };
  }
  return SUBMISSION_STATES.failed;
}

// 对超过 10000 的数字进行格式化
export function compactNumber(value) {
  const n = Number(value) || 0;
  if (n < 10000) return String(n);
  return (n / 10000).toFixed(n < 100000 ? 1 : 0) + '万';
}
