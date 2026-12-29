import { icon } from './icons.js';
import { LSAW_CSS } from './styles.js';
import { SEARCH_SCOPES, PREVIEW_LIMIT } from './config.js';
import { getSettings, getRecentSearches, pushRecentSearch, clearRecentSearches } from './store.js';
import { searchUsers, searchProblems, searchTrainings, clearTrainingProgress } from './api.js';
import {
  renderUserCard, renderProblemCard, renderTrainingCard, renderCluster, renderWidenLinks,
  renderEmptyState, renderErrorState, renderLoadingState, renderIdleState, renderRecentState,
  problemListHref, trainingListHref,
} from './results.js';
import { compactNumber } from './format.js';
import { settingsDialogMarkup, mountSettingsDialog } from './settings.js';

const DEBOUNCE_MS = 300;
const categories = SEARCH_SCOPES.filter(scope => scope.key !== 'all');

const sources = {
  problem: { search: searchProblems, render: renderProblemCard, href: problemListHref },
  user: { search: searchUsers, render: renderUserCard },
  official: {
    search: (word, options) => searchTrainings(word, 'official', options),
    render: (item, word) => renderTrainingCard(item, 'official', word),
  },
  userlist: {
    search: (word, options) => searchTrainings(word, 'select', options),
    render: (item, word) => renderTrainingCard(item, 'userlist', word),
    href: word => trainingListHref(word, 'select'),
  },
};

// 输入框里的左右键优先移动光标或收起选区。只有向外越过边界或已选中结果时才切换。
export function adjacentScope(scope, step, input, activeIndex = -1) {
  if (input) {
    const { selectionStart, selectionEnd, value } = input;
    if (selectionStart !== selectionEnd) return null;
    const edge = step < 0 ? 0 : value.length;
    if (activeIndex < 0 && selectionStart !== edge) return null;
  }
  const index = SEARCH_SCOPES.findIndex(item => item.key === scope);
  const count = SEARCH_SCOPES.length;
  return SEARCH_SCOPES[(index + step + count) % count].key;
}

function shellMarkup() {
  const tabs = SEARCH_SCOPES.map(({ key, label }) => `
    <button type="button" id="tab-${key}" role="tab" data-scope="${key}" aria-controls="results"
      aria-selected="${key === 'all'}" tabindex="${key === 'all' ? 0 : -1}">${label}<span class="lsaw-count"></span></button>`);

  return `<div class="lsaw-panel">
    <div class="lsaw-toolbar">
      <div class="lsaw-field">
        ${icon('search')}
        <input class="lsaw-input" type="search" autocomplete="off" spellcheck="false" autofocus
          placeholder="${SEARCH_SCOPES[0].hint}" aria-label="搜索关键词" aria-controls="results">
        <button type="button" class="lsaw-icon-btn" data-clear aria-label="清空关键词" title="清空关键词" hidden>
          ${icon('closeFilled')}
        </button>
      </div>
      <button type="button" class="lsaw-icon-btn" data-close aria-label="关闭搜索">关闭</button>
    </div>
    <div class="lsaw-tabs" role="tablist" aria-label="搜索范围">${tabs.join('')}</div>
    <div class="lsaw-body" id="results" role="tabpanel" aria-labelledby="tab-all" tabindex="-1"></div>
    <footer class="lsaw-footer">
      <span class="lsaw-summary"></span>
      <span class="lsaw-sr" role="status" aria-atomic="true"></span>
      <div class="lsaw-keys">
        <span><kbd>←</kbd><kbd>→</kbd>分类</span>
        <span><kbd>↑</kbd><kbd>↓</kbd>选择</span>
        <span><kbd>Enter</kbd>打开</span>
        <span><kbd>Esc</kbd><span data-escape>关闭</span></span>
      </div>
      <button type="button" data-open-settings>${icon('settings')}搜索设置</button>
    </footer>
  </div>${settingsDialogMarkup()}`;
}

export function mountSearchUI(shadow) {
  const style = document.createElement('style');
  style.textContent = LSAW_CSS;
  const dialog = document.createElement('dialog');
  dialog.className = 'lsaw-overlay';
  dialog.setAttribute('aria-label', '在洛谷搜索');
  dialog.innerHTML = shellMarkup();

  const entrance = document.createElement('button');
  entrance.type = 'button';
  entrance.className = 'lsaw-entrance';
  entrance.setAttribute('aria-label', '打开洛谷搜索');
  entrance.setAttribute('aria-haspopup', 'dialog');
  entrance.innerHTML = icon('search', { size: 20 }) +
    '<span aria-hidden="true">洛谷搜索 <kbd>Ctrl / ⌘ + ;</kbd></span>';
  shadow.append(style, entrance, dialog);

  const panel = dialog.querySelector('.lsaw-panel');
  const input = panel.querySelector('input');
  const clearButton = panel.querySelector('[data-clear]');
  const escapeHint = panel.querySelector('[data-escape]');
  const tabs = Array.from(panel.querySelectorAll('[role="tab"]'));
  const body = panel.querySelector('.lsaw-body');
  const status = panel.querySelector('[role="status"]');
  const summary = panel.querySelector('.lsaw-summary');
  const settings = dialog.querySelector('[data-settings-dialog]');
  let savedScroll = 0;
  const settingsDialog = mountSettingsDialog(settings, {
    onChange: () => { if (!controller && !timer) render(); },
    onClose: () => {
      panel.hidden = false;
      dialog.setAttribute('aria-label', '在洛谷搜索');
      body.scrollTop = savedScroll;
      input.focus();
    },
  });

  let scope = 'all';
  let query = '';
  let expandOfficial = false;
  let activeIndex = -1;
  let cyclingScopes = false;
  let timer = null;
  let controller = null;
  // 只复用当前关键词已返回的分类。限定范围搜索时，不请求其余接口。
  const results = new Map();

  function currentScopes() {
    return scope === 'all' ? categories : categories.filter(category => category.key === scope);
  }

  function configureLinks(container) {
    if (getSettings().openInNewTab) {
      for (const link of container.querySelectorAll('a[href]')) {
        link.target = '_blank';
        link.rel = 'noopener';
      }
    }
  }

  function setBody(html, message = '') {
    activeIndex = -1;
    body.innerHTML = html;
    body.scrollTop = 0;
    summary.textContent = message;
    status.textContent = message;
    configureLinks(body);
  }

  function updateCounts() {
    const complete = categories.every(({ key }) => results.has(key));
    const total = complete ? categories.reduce((sum, { key }) => sum + results.get(key).count, 0) : null;
    for (const tab of tabs) {
      const key = tab.dataset.scope;
      const count = key === 'all' ? total : results.get(key)?.count;
      tab.querySelector('.lsaw-count').textContent = count == null ? '' : compactNumber(count);
    }
  }

  function clusterFor({ key, label, icon }) {
    const result = results.get(key);
    if (!result?.items.length) return '';
    const { problemDisplayNumber, listDisplayNumber } = getSettings();
    const limit = key === 'user' || key === 'problem' ? problemDisplayNumber : listDisplayNumber;
    const items = scope === 'official' && expandOfficial ? result.items
      : result.items.slice(0, scope === 'all' ? Math.min(limit, PREVIEW_LIMIT) : limit);
    const source = sources[key];
    const more = result.items.length > items.length && (key === 'official' || (scope === 'all' && limit > items.length));
    return renderCluster({
      icon, title: label, keyword: query, items, count: result.count, render: source.render,
      more: more ? key : null,
      viewAll: source.href && result.count > items.length && { href: source.href(query), label: '查看全部' },
    });
  }

  function render(waitingForOfficial = false) {
    updateCounts();
    if (!query) {
      const recent = getSettings().rememberSearches ? getRecentSearches() : [];
      setBody(recent.length ? renderRecentState(recent) : renderIdleState(scope), '洛谷搜索');
      return;
    }
    const scopes = currentScopes();
    const failed = scopes.filter(({ key }) => !results.has(key) && !(waitingForOfficial && key === 'official'));
    if (failed.length === scopes.length) {
      setBody(renderErrorState(), '搜索失败');
      return;
    }
    const total = scopes.reduce((sum, { key }) => sum + (results.get(key)?.count || 0), 0);
    const error = failed.length ? `<div class="lsaw-notice" role="alert">${icon('warning')}
      ${failed.map(category => category.label).join('、')}加载失败
      <button type="button" class="lsaw-link" data-retry>重试</button></div>` : '';
    const html = scopes.map(category => waitingForOfficial && category.key === 'official'
      ? '<div class="lsaw-cluster-head" data-waiting>正在加载官方题单…</div>'
      : clusterFor(category)).join('');
    setBody(error + (html ? html + renderWidenLinks(query) : renderEmptyState(query, scope !== 'all')),
      `找到 ${total} 条结果`);
  }

  function cancelSearch() {
    clearTimeout(timer);
    timer = null;
    controller?.abort();
    controller = null;
  }

  function showLoading() {
    if (!body.querySelector('.lsaw-skeleton')) setBody(renderLoadingState(), '正在搜索');
  }

  async function search() {
    cancelSearch();
    const pending = currentScopes().filter(({ key }) => !results.has(key));
    if (!query || !pending.length) {
      render();
      return;
    }
    showLoading();
    controller = new AbortController();
    const { signal } = controller;
    // 其余搜索先显示。官方目录返回后只替换占位行，保留当前键盘焦点。
    const official = pending.find(category => category.key === 'official');
    const requests = pending.map(async category => {
      const response = await sources[category.key].search(query, { signal });
      if (!signal.aborted) results.set(category.key, response);
    });
    const complete = Promise.allSettled(requests);
    if (official && scope === 'all') {
      await Promise.allSettled(requests.filter((_, index) => pending[index] !== official));
      if (!signal.aborted && !results.has('official') && [...results.values()].some(result => result.items.length)) {
        render(true);
      }
    }
    await complete;
    if (signal.aborted) return;
    controller = null;
    const placeholder = body.querySelector('[data-waiting]');
    if (!placeholder || !results.has('official')) {
      render();
      return;
    }
    const fragment = document.createElement('template');
    fragment.innerHTML = clusterFor(official);
    configureLinks(fragment.content);
    placeholder.replaceWith(fragment.content);
    activeIndex = Array.from(rows()).findIndex(row => row.classList.contains('is-active'));
    updateCounts();
    const total = [...results.values()].reduce((sum, result) => sum + result.count, 0);
    status.textContent = summary.textContent = `找到 ${total} 条结果`;
  }

  function changeQuery(value, immediate = false) {
    cyclingScopes = false;
    cancelSearch();
    if (input.value !== value) input.value = value;
    clearButton.hidden = !value;
    escapeHint.textContent = value ? '清空' : '关闭';
    query = value.trim();
    expandOfficial = false;
    results.clear();
    updateCounts();
    if (!query || immediate) {
      search();
    } else {
      showLoading();
      timer = setTimeout(search, DEBOUNCE_MS);
    }
  }

  function selectScope(key, focusTab = false) {
    const changed = key !== scope;
    scope = key;
    input.placeholder = SEARCH_SCOPES.find(item => item.key === scope).hint;
    body.setAttribute('aria-labelledby', 'tab-' + scope);
    tabs.forEach(tab => {
      const selected = tab.dataset.scope === scope;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute('aria-selected', String(selected));
      if (selected && focusTab) tab.focus();
    });
    if (changed) search();
    if (!focusTab) input.focus();
  }

  function rows() {
    return body.querySelectorAll('[data-card], [data-recent], [data-example]');
  }

  function setActive(index) {
    activeIndex = index;
    const list = rows();
    list.forEach((row, i) => row.classList.toggle('is-active', i === index));
    const current = list[index];
    if (current) {
      current.scrollIntoView({ block: 'nearest' });
      const submission = current.querySelector('.lsaw-row-icon[aria-label]')?.getAttribute('aria-label');
      status.textContent = current.innerText + (submission ? '，' + submission : '') +
        '，第 ' + (index + 1) + ' 项，共 ' + list.length + ' 项';
    }
  }

  function open() {
    if (dialog.open) return;
    results.clear();
    clearTrainingProgress();
    updateCounts();
    dialog.showModal();
    search();
    input.focus();
  }

  function close() {
    if (!dialog.open) return;
    if (!settings.hidden) settingsDialog.close();
    cancelSearch();
    dialog.close();
  }

  function escape() {
    if (!settings.hidden) settingsDialog.close();
    else if (input.value) {
      changeQuery('');
      input.focus();
    } else close();
  }

  entrance.addEventListener('click', open);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    escape();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      if (settings.hidden) close();
      else settingsDialog.close();
    }
  });
  panel.querySelector('[data-close]').addEventListener('click', close);
  panel.querySelector('[data-open-settings]').addEventListener('click', () => {
    savedScroll = body.scrollTop;
    panel.hidden = true;
    dialog.setAttribute('aria-label', '搜索设置');
    settingsDialog.open();
  });
  clearButton.addEventListener('click', () => {
    changeQuery('');
    input.focus();
  });

  tabs.forEach(tab => {
    // 按 Enter 或空格激活当前分类时，回到输入框继续编辑。
    tab.addEventListener('click', event => selectScope(tab.dataset.scope, event.detail > 0 && !!input.value));
  });

  body.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) event.target.scrollIntoView({ block: 'nearest' });
  });

  input.addEventListener('input', event => {
    if (!event.isComposing) changeQuery(input.value);
  });
  input.addEventListener('compositionstart', cancelSearch);
  input.addEventListener('compositionend', () => changeQuery(input.value));
  function resumeEditing() {
    cyclingScopes = false;
    setActive(-1);
  }
  input.addEventListener('pointerdown', resumeEditing);
  input.addEventListener('blur', resumeEditing);

  dialog.addEventListener('keydown', event => {
    const { key } = event;
    const inInput = event.target === input;
    const onTab = tabs.includes(event.target);
    const horizontal = key === 'ArrowLeft' || key === 'ArrowRight';
    if (!horizontal || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) cyclingScopes = false;

    // 从标签或结果直接打字时，把本次按键交给原生输入框，保留输入法和撤销栈。
    if (!inInput && (onTab || body.contains(event.target)) && !event.isComposing &&
        !event.altKey && !event.metaKey && !event.ctrlKey &&
        ((key.length === 1 && key !== ' ') || key === 'Backspace' || key === 'Delete' ||
          key === 'Dead' || key === 'Process' || event.keyCode === 229)) {
      input.focus();
      return;
    }
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      escape();
      return;
    }
    if (event.key === 'Tab') {
      const elements = Array.from(dialog.querySelectorAll('a[href], button, input, [tabindex]'))
        .filter(el => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length);
      const first = elements[0], last = elements.at(-1);
      if (shadow.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
      return;
    }
    if (!panel.contains(event.target) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    if (horizontal) {
      const step = key === 'ArrowRight' ? 1 : -1;
      const next = adjacentScope(scope, step, inInput && !cyclingScopes ? input : null, activeIndex);
      if (!next) return;
      event.preventDefault();
      // 从输入框切换时保留光标。连续方向键可反向切换，编辑后恢复光标移动。
      cyclingScopes = inInput;
      selectScope(next, !inInput);
      return;
    }
    if (onTab && (key === 'Home' || key === 'End')) {
      event.preventDefault();
      selectScope((key === 'Home' ? tabs[0] : tabs.at(-1)).dataset.scope, true);
      return;
    }
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      if (!inInput && !onTab && !body.contains(event.target)) return;
      const list = rows();
      if (!list.length) return;
      event.preventDefault();
      const index = inInput ? activeIndex : Array.from(list).indexOf(event.target);
      const step = key === 'ArrowDown' ? 1 : -1;
      const start = index < 0 && step < 0 ? 0 : index;
      const next = (start + step + list.length) % list.length;
      if (inInput) setActive(next);
      else list[next].focus();
    } else if (inInput && key === 'Enter') {
      event.preventDefault();
      const list = rows();
      if (list[activeIndex]) list[activeIndex].click();
      else if (query) {
        const source = scope === 'all' ? sources.problem : sources[scope];
        if (source.href) {
          pushRecentSearch(query);
          const href = source.href(query);
          window.open(href, getSettings().openInNewTab ? '_blank' : '_self', 'noopener');
        } else if (list.length) list[0].click();
        else search();
      }
    }
  });

  body.addEventListener('click', event => {
    const target = event.target.closest('a, button');
    if (!target) return;
    if (target.hasAttribute('data-recent') || target.hasAttribute('data-example')) {
      changeQuery(target.dataset.recent ?? target.dataset.example, true);
      input.focus();
    } else if (target.hasAttribute('data-clear-recent')) {
      clearRecentSearches();
      render();
      input.focus();
    } else if (target.hasAttribute('data-retry')) {
      search();
      input.focus();
    } else if (target.hasAttribute('data-more')) {
      if (scope === 'official' && target.dataset.more === 'official') {
        expandOfficial = true;
        render();
        input.focus();
      } else selectScope(target.dataset.more);
    } else if (target.href) pushRecentSearch(query);
  });

  return { open, close, toggle: () => dialog.open ? close() : open(), isOpen: () => dialog.open };
}
