import { icon } from './icons.js';
import { SETTINGS_DEFAULTS, PREVIEW_LIMIT } from './config.js';
import { getSettings, updateSetting, clearRecentSearches, getRecentSearches } from './store.js';

function toggleRow(key, label) {
  return `<label class="lsaw-setting">
    ${label}
    <input type="checkbox" role="switch" data-toggle="${key}" ${getSettings()[key] ? 'checked' : ''}>
    <span class="lsaw-switch"></span>
  </label>`;
}

function numberRow(key, label) {
  const value = Number(getSettings()[key]) || SETTINGS_DEFAULTS[key];
  return `<label class="lsaw-number">
    ${label}
    <input type="number" min="1" max="50" value="${value}" data-number="${key}">
  </label>`;
}

// 搜索与设置共用一个模态框，切换视图时保留搜索结果和滚动位置。
export function settingsDialogMarkup() {
  return `<section class="lsaw-settings" data-settings-dialog hidden>
    <header>
      <h2>搜索设置</h2>
      <button type="button" class="lsaw-icon-btn" data-settings-close aria-label="返回搜索">${icon('close', { size: 24 })}</button>
    </header>
    <div class="lsaw-options">
      <h3>分类显示上限</h3>
      <p>可设置 1 至 50 条。“全部”中每类最多预览 ${PREVIEW_LIMIT} 条。</p>
      <div class="lsaw-numbers">
        ${numberRow('problemDisplayNumber', '题目和用户')}
        ${numberRow('listDisplayNumber', '题单')}
      </div>
      ${toggleRow('openInNewTab', '在新标签页打开结果')}
      ${toggleRow('rememberSearches', '记录最近搜索')}
      <button type="button" class="lsaw-link" data-clear-recent>清除最近搜索</button>
    </div>
    <footer>
      <span>更改会自动保存</span>
      <button type="button" class="lsaw-primary" data-settings-close>完成${icon('checkmark')}</button>
    </footer>
  </section>`;
}

export function mountSettingsDialog(settings, { onChange, onClose }) {
  const clearButton = settings.querySelector('[data-clear-recent]');

  function open() {
    clearButton.disabled = !getRecentSearches().length;
    clearButton.textContent = '清除最近搜索';
    settings.hidden = false;
    settings.querySelector('[data-number]').focus();
  }

  function close() {
    // 离开数字输入框时先提交更改，包含按 Esc 返回的情况。
    settings.querySelector(':focus')?.blur();
    settings.hidden = true;
    onClose();
  }

  settings.addEventListener('click', event => {
    if (event.target.closest('[data-settings-close]')) close();
    if (event.target === clearButton) {
      clearRecentSearches();
      clearButton.textContent = '已清除最近搜索';
      clearButton.disabled = true;
      onChange();
    }
  });

  settings.addEventListener('change', event => {
    const input = event.target;
    if (input.dataset.toggle) {
      updateSetting(input.dataset.toggle, input.checked);
    } else if (input.dataset.number) {
      const key = input.dataset.number;
      const value = input.value === '' ? SETTINGS_DEFAULTS[key] : Math.round(input.valueAsNumber);
      input.value = String(Math.min(50, Math.max(1, value)));
      updateSetting(key, Number(input.value));
    }
    onChange();
  });

  return { open, close };
}
