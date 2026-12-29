import { icon } from './icons.js';
import { PROBLEM_TYPES, SEARCH_SCOPES } from './config.js';
import {
  escapeHtml, percentColor, difficultyInfo, submissionInfo, userColor, compactNumber, clamp,
} from './format.js';

export function problemListHref(keyword) {
  return '/problem/list?keyword=' + encodeURIComponent(keyword) +
    '&page=1&type=' + encodeURIComponent(PROBLEM_TYPES);
}

export function trainingListHref(keyword, type) {
  if (type === 'official') return '/training/list';
  return '/training/list?keyword=' + encodeURIComponent(keyword) + '&page=1&type=' + type;
}

// 在原文上匹配，分别转义每一段，避免破坏实体或将关键词当作正则表达式。
function highlight(value, keyword) {
  const text = String(value ?? '');
  if (!keyword) return escapeHtml(text);
  const pattern = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu');
  let html = '';
  let offset = 0;
  for (const match of text.matchAll(pattern)) {
    html += escapeHtml(text.slice(offset, match.index)) + '<mark>' + escapeHtml(match[0]) + '</mark>';
    offset = match.index + match[0].length;
  }
  return html + escapeHtml(text.slice(offset));
}

function resultRow(href, leading, label, meta, title, identifier = '') {
  return `<a class="lsaw-row" href="${escapeHtml(href)}" data-card title="${escapeHtml(title)}">
    ${leading}
    <span class="lsaw-row-label">${label}</span>
    ${identifier}
    <span class="lsaw-row-meta">${meta}</span>
  </a>`;
}

function rating(kind, level) {
  const value = typeof level === 'string' ? Number(level) : level;
  if (!Number.isInteger(value) || value < 3) return '';
  const color = value >= 8 ? 'gold-3' : value >= 6 ? 'blue-3' : 'green-3';
  const label = `${kind.toUpperCase()} 评级 ${value}`;
  const ink = kind === 'ccf' ? `;--rating-ink:var(--lcolor--foreground-${color}, ${color === 'blue-3' ? '#fff' : '#161616'})` : '';
  return `<span class="lsaw-rating" role="img" aria-label="${label}" title="${label}"
    style="color:var(--lsaw-${color})${ink}">${icon(kind)}</span>`;
}

// 搜索用户和题单作者共用同一套名称、牌子、OI 认证和 XCPC 认证。
function userLabel(user, keyword) {
  const badge = user.badge ? `<span class="lsaw-row-badge" title="${escapeHtml(user.badge)}">${escapeHtml(user.badge)}</span>` : '';
  return `<span class="lsaw-identity" style="--user:var(--lsaw-${userColor(user.color)})">
    <strong class="lsaw-name${user.isBanned ? ' is-banned' : ''}" title="${escapeHtml(user.name)}">${highlight(user.name, keyword)}</strong>
    ${badge}${rating('ccf', user.ccfLevel)}${rating('xcpc', user.xcpcLevel)}
  </span>`;
}

export function renderUserCard(user, keyword) {
  const leading = `<span class="lsaw-row-icon" style="color:var(--lsaw-${userColor(user.color)})">${icon('user')}</span>`;
  const meta = `<span class="lsaw-id">UID ${escapeHtml(user.uid)}</span>`;
  return resultRow('/user/' + user.uid, leading, userLabel(user, keyword), meta, user.name);
}

export function renderProblemCard(problem, keyword) {
  const level = difficultyInfo(problem.difficulty);
  const status = submissionInfo(problem);
  const leading = `<span class="lsaw-row-icon" style="color:var(--lsaw-${status.color})" role="img"
    aria-label="${status.label}" title="${status.label}">${icon(status.icon)}</span>`;
  const pid = `<span class="lsaw-id lsaw-pid" title="${escapeHtml(problem.pid)}">${highlight(problem.pid, keyword)}</span>`;
  const meta = `<span class="lsaw-level" style="--level:var(--lsaw-${level.color})">${escapeHtml(level.name)}</span>`;
  return resultRow('/problem/' + problem.pid, leading, highlight(problem.name, keyword), meta, problem.name, pid);
}

function trainingPie(training, variant) {
  if (training.accepted == null) {
    return `<span class="lsaw-row-icon lsaw-list-icon">${icon(variant)}</span>`;
  }
  const total = Number(training.problemCount) || 0;
  const ratio = total > 0 ? clamp((Number(training.accepted) || 0) / total, 0, 1) : 0;
  const title = `已通过 ${escapeHtml(training.accepted)} / ${total} 题`;
  if (ratio <= 0) return `<span class="lsaw-row-icon lsaw-pie is-empty" title="${title}"></span>`;
  const percent = +(ratio * 100).toFixed(3) + '%';
  const fill = ratio === 1 ? percentColor(ratio, 1) : 'var(--lsaw-blue)';
  return `<span class="lsaw-row-icon lsaw-pie" title="${title}"
    style="background:conic-gradient(${fill} 0 ${percent}, var(--lsaw-pie-rest) ${percent} 100%)"></span>`;
}

export function renderTrainingCard(training, variant, keyword) {
  const author = training.provider ? userLabel(training.provider) : '';
  const size = `<span>${compactNumber(training.problemCount)} 题</span>`;
  const progress = training.accepted == null ? size
    : `<span title="通过题数 / 总题数">${escapeHtml(training.accepted)} / ${escapeHtml(training.problemCount)}</span>`;
  const meta = variant === 'userlist' ? author + size
    : `${progress}<span class="lsaw-stars" title="收藏人数">${icon('star', { size: 14 })}${compactNumber(training.markCount)}</span>`;
  return resultRow('/training/' + training.id, trainingPie(training, variant), highlight(training.name, keyword), meta, training.name);
}

export function renderCluster(cluster) {
  const { title, count, viewAll, items, render, more, keyword } = cluster;
  let action = '';
  if (more) {
    action = `<button type="button" class="lsaw-link" data-more="${more}" aria-label="查看更多${escapeHtml(title)}">查看更多${icon('arrowRight')}</button>`;
  } else if (viewAll) {
    action = `<a class="lsaw-link" href="${escapeHtml(viewAll.href)}">${escapeHtml(viewAll.label)}${icon('launch')}</a>`;
  }
  return `<section class="lsaw-cluster">
    <div class="lsaw-cluster-head">
      <h2>${icon(cluster.icon)}${escapeHtml(title)}<span class="lsaw-count">${compactNumber(count)}</span></h2>
      ${action}
    </div>
    ${items.map(item => render(item, keyword)).join('')}
  </section>`;
}

export function renderWidenLinks(keyword) {
  const links = [
    ['题目', problemListHref(keyword)],
    ['用户题单', trainingListHref(keyword, 'select')],
    ['浏览官方题单', trainingListHref(keyword, 'official')],
  ];
  return `<div class="lsaw-widen"><span>前往洛谷</span>
    ${links.map(([label, href]) => `<a class="lsaw-link" href="${escapeHtml(href)}">${label}${icon('launch', { size: 14 })}</a>`).join('')}
  </div>`;
}

export function renderEmptyState(keyword, scoped = false) {
  return `<div class="lsaw-state">
    ${icon('search', { size: 32 })}
    <h2>没有找到“${escapeHtml(keyword)}”</h2>
    <p>试试更短的关键词，或检查题号是否正确。</p>
    ${scoped ? `<button type="button" class="lsaw-link" data-more="all">搜索全部分类${icon('arrowRight')}</button>` : ''}
  </div>${renderWidenLinks(keyword)}`;
}

export function renderErrorState() {
  return `<div class="lsaw-state" role="alert">
    ${icon('warning', { size: 32, className: 'is-error' })}
    <h2>搜索失败</h2>
    <p>暂时无法连接到洛谷，请检查网络后重试。</p>
    <button type="button" class="lsaw-primary" data-retry>重试${icon('reset')}</button>
  </div>`;
}

export function renderLoadingState() {
  return `<div class="lsaw-skeleton" aria-hidden="true">
    <div class="lsaw-cluster-head">正在搜索…</div>
    ${'<div class="lsaw-skeleton-row"></div>'.repeat(3)}
  </div>`;
}

export function renderIdleState(scope = 'all') {
  const { examples } = SEARCH_SCOPES.find(item => item.key === scope);
  return `<div class="lsaw-state">
    <svg aria-hidden="true" viewBox="0 0 88 64" width="88" height="64" fill="none" stroke-width="2">
      <path stroke="var(--lsaw-strong)" d="M3 22h8m-4-4v8m69 24h8m-4-4v8M68 6h6m-3-3v6"/>
      <path fill="var(--lsaw-selected)" stroke="var(--lsaw-blue)" d="M16 12h40v48H16z"/>
      <path fill="var(--lsaw-layer)" stroke="var(--lsaw-text)" d="M22 6h40v48H22z"/>
      <path stroke="var(--lsaw-text)" d="M30 16h24m-24 8h13m-13 8h9m-9 8h6"/>
      <circle cx="57" cy="38" r="14" fill="var(--lsaw-selected)" stroke="var(--lsaw-blue)"/>
      <path stroke="var(--lsaw-blue)" d="m67 48 13 13M49 38a8 8 0 0 1 8-8"/>
    </svg>
    <h2>搜索洛谷</h2>
    <div class="lsaw-examples">试试搜索
      ${examples.map(word => `<button class="lsaw-link" type="button" data-example="${escapeHtml(word)}">${escapeHtml(word)}</button>`).join('')}
    </div>
  </div>`;
}

export function renderRecentState(recent) {
  return `<section class="lsaw-cluster">
    <div class="lsaw-cluster-head">
      <h2>${icon('recent')}最近搜索</h2>
      <button type="button" class="lsaw-link" data-clear-recent>清空</button>
    </div>
    ${recent.map(word => `<button type="button" class="lsaw-row" data-recent="${escapeHtml(word)}">
      ${icon('time')}<span class="lsaw-row-label">${escapeHtml(word)}</span>${icon('arrowRight')}
    </button>`).join('')}
  </section>`;
}
