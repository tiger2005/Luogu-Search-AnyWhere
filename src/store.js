// 存储用户设置和最近搜索记录

import {
  SETTINGS_DEFAULTS,
  STORAGE_KEY_SETTINGS,
  STORAGE_KEY_RECENT,
  RECENT_LIMIT,
} from './config.js';

let settingsCache = null;
let recentCache = null;

// 读取 JSON 数据
function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch (err) {
    return fallback;
  }
}

// 写入 JSON 数据
function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // 不处理错误
  }
}

// 获取用户设置
export function getSettings() {
  if (settingsCache) return settingsCache;
  const stored = readJson(STORAGE_KEY_SETTINGS, {});
  settingsCache = Object.assign({}, SETTINGS_DEFAULTS, stored);
  return settingsCache;
}

// 更新用户设置
export function updateSetting(key, value) {
  const settings = getSettings();
  settings[key] = value;
  writeJson(STORAGE_KEY_SETTINGS, settings);
  return settings;
}

// 获取最近搜索记录
export function getRecentSearches() {
  if (!recentCache) {
    const stored = readJson(STORAGE_KEY_RECENT, []);
    recentCache = Array.isArray(stored) ? stored.filter((item) => typeof item === 'string') : [];
  }
  return recentCache;
}

// 添加最近搜索记录
export function pushRecentSearch(keyword) {
  const word = String(keyword || '').trim();
  if (!word) return getRecentSearches();
  if (!getSettings().rememberSearches) return getRecentSearches();
  const list = getRecentSearches().filter((item) => item !== word);
  list.unshift(word);
  recentCache = list.slice(0, RECENT_LIMIT);
  writeJson(STORAGE_KEY_RECENT, recentCache);
  return recentCache;
}

// 清空最近搜索记录
export function clearRecentSearches() {
  recentCache = [];
  writeJson(STORAGE_KEY_RECENT, recentCache);
  return recentCache;
}
