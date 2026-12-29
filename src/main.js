// 入口文件

import { mountSearchUI } from './overlay.js';
import { loadFontFaces } from './fonts.js';
import { TOGGLE_SHORTCUT_KEY } from './config.js';

// 洛谷把自动模式解析成实际主题写到 <html>。旧页面没有该属性时跟随系统。
function followTheme(host) {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const sync = () => {
    const theme = root.dataset.lcolorTheme;
    host.dataset.theme = theme === 'light' || theme === 'dark' ? theme : system.matches ? 'dark' : 'light';
  };
  sync();
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-lcolor-theme'] });
  system.addEventListener('change', sync);
}

function bootSearchAnywhere() {
  if (document.getElementById('lsaw-root')) return;

  // 预先加载字体
  loadFontFaces();

  const host = document.createElement('div');
  host.id = 'lsaw-root';
  followTheme(host);
  const shadow = host.attachShadow({ mode: 'open' });
  const controller = mountSearchUI(shadow);

  document.body.appendChild(host);

  // 绑定快捷键
  document.addEventListener('keydown', function (event) {
    const isToggleKey = event.key === TOGGLE_SHORTCUT_KEY;
    if (isToggleKey && (event.ctrlKey || event.metaKey) && !event.altKey) {
      event.preventDefault();
      controller.toggle();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootSearchAnywhere);
} else {
  bootSearchAnywhere();
}
