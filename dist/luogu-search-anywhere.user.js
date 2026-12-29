// ==UserScript==
// @name         Luogu Search AnyWhere
// @namespace    https://greasyfork.org/users/829530
// @version      1.0.3
// @description  在洛谷搜索题目、用户和题单，查看提交状态与通过进度。
// @author       tiger2005
// @homepageURL  https://github.com/tiger2005/Luogu-Search-AnyWhere
// @supportURL   https://github.com/tiger2005/Luogu-Search-AnyWhere/issues
// @match        https://www.luogu.com.cn/*
// @icon         data:image/svg+xml;base64,PHN2ZyBjbGFzcz0ibHNhdy1pY29uIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiIgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBmaWxsPSIjMGY2MmZlIiBhcmlhLWhpZGRlbj0idHJ1ZSIgZm9jdXNhYmxlPSJmYWxzZSI+PHBhdGggZD0iTTE1LDE0LjNMMTAuNywxMGMxLjktMi4zLDEuNi01LjgtMC43LTcuN1M0LjIsMC43LDIuMywzUzAuNyw4LjgsMywxMC43YzIsMS43LDUsMS43LDcsMGw0LjMsNC4zTDE1LDE0LjN6IE0yLDYuNQlDMiw0LDQsMiw2LjUsMlMxMSw0LDExLDYuNVM5LDExLDYuNSwxMVMyLDksMiw2LjV6Ii8+PC9zdmc+
// @grant        none
// @license      MIT
// @downloadURL  https://update.greasyfork.org/scripts/442416/Luogu%20Search%20AnyWhere.user.js
// @updateURL    https://update.greasyfork.org/scripts/442416/Luogu%20Search%20AnyWhere.meta.js
// ==/UserScript==

(function () {
  'use strict';

// ---------------------------------------------------------------- src/icons.js
// Carbon UI icons, @carbon/icons 11.90.0. Copyright 2015 IBM Corp.
// Apache-2.0, see licenses/carbon-icons-LICENSE.txt and THIRD_PARTY_NOTICES.md.
// Changes: extracted SVG contents, supplied a shared wrapper and local names.
// The two Luogu rating glyphs and the missing-icon fallback are original artwork.

const RAW = {
  checkmark: ['0 0 32 32', '<path d="M13 24 4 15 5.414 13.586 13 21.171 26.586 7.586 28 9 13 24z"/>'],  // checkmark @32px
  search: ['0 0 16 16', '<path d="M15,14.3L10.7,10c1.9-2.3,1.6-5.8-0.7-7.7S4.2,0.7,2.3,3S0.7,8.8,3,10.7c2,1.7,5,1.7,7,0l4.3,4.3L15,14.3z M2,6.5	C2,4,4,2,6.5,2S11,4,11,6.5S9,11,6.5,11S2,9,2,6.5z"/>'],  // search @16px
  close: ['0 0 32 32', '<path d="M17.4141 16 24 9.4141 22.5859 8 16 14.5859 9.4143 8 8 9.4141 14.5859 16 8 22.5859 9.4143 24 16 17.4141 22.5859 24 24 22.5859 17.4141 16z"/>'],  // close @32px
  closeFilled: ['0 0 16 16', '<path d="M8,1C4.1,1,1,4.1,1,8s3.1,7,7,7s7-3.1,7-7S11.9,1,8,1z M10.7,11.5L8,8.8l-2.7,2.7l-0.8-0.8L7.2,8L4.5,5.3l0.8-0.8L8,7.2	l2.7-2.7l0.8,0.8L8.8,8l2.7,2.7L10.7,11.5z"/>'],  // close--filled @16px
  settings: ['0 0 16 16', '<path d="M13.5,8.4c0-0.1,0-0.3,0-0.4c0-0.1,0-0.3,0-0.4l1-0.8c0.4-0.3,0.4-0.9,0.2-1.3l-1.2-2C13.3,3.2,13,3,12.6,3	c-0.1,0-0.2,0-0.3,0.1l-1.2,0.4c-0.2-0.1-0.4-0.3-0.7-0.4l-0.3-1.3C10.1,1.3,9.7,1,9.2,1H6.8c-0.5,0-0.9,0.3-1,0.8L5.6,3.1	C5.3,3.2,5.1,3.3,4.9,3.4L3.7,3C3.6,3,3.5,3,3.4,3C3,3,2.7,3.2,2.5,3.5l-1.2,2C1.1,5.9,1.2,6.4,1.6,6.8l0.9,0.9c0,0.1,0,0.3,0,0.4	c0,0.1,0,0.3,0,0.4L1.6,9.2c-0.4,0.3-0.5,0.9-0.2,1.3l1.2,2C2.7,12.8,3,13,3.4,13c0.1,0,0.2,0,0.3-0.1l1.2-0.4	c0.2,0.1,0.4,0.3,0.7,0.4l0.3,1.3c0.1,0.5,0.5,0.8,1,0.8h2.4c0.5,0,0.9-0.3,1-0.8l0.3-1.3c0.2-0.1,0.4-0.2,0.7-0.4l1.2,0.4	c0.1,0,0.2,0.1,0.3,0.1c0.4,0,0.7-0.2,0.9-0.5l1.1-2c0.2-0.4,0.2-0.9-0.2-1.3L13.5,8.4z M12.6,12l-1.7-0.6c-0.4,0.3-0.9,0.6-1.4,0.8	L9.2,14H6.8l-0.4-1.8c-0.5-0.2-0.9-0.5-1.4-0.8L3.4,12l-1.2-2l1.4-1.2c-0.1-0.5-0.1-1.1,0-1.6L2.2,6l1.2-2l1.7,0.6	C5.5,4.2,6,4,6.5,3.8L6.8,2h2.4l0.4,1.8c0.5,0.2,0.9,0.5,1.4,0.8L12.6,4l1.2,2l-1.4,1.2c0.1,0.5,0.1,1.1,0,1.6l1.4,1.2L12.6,12z"/><path d="M8,11c-1.7,0-3-1.3-3-3s1.3-3,3-3s3,1.3,3,3C11,9.6,9.7,11,8,11C8,11,8,11,8,11z M8,6C6.9,6,6,6.8,6,7.9C6,7.9,6,8,6,8	c0,1.1,0.8,2,1.9,2c0,0,0.1,0,0.1,0c1.1,0,2-0.8,2-1.9c0,0,0-0.1,0-0.1C10,6.9,9.2,6,8,6C8.1,6,8,6,8,6z"/>'],  // settings @16px
  launch: ['0 0 16 16', '<path d="M13,14H3c-0.6,0-1-0.4-1-1V3c0-0.6,0.4-1,1-1h5v1H3v10h10V8h1v5C14,13.6,13.6,14,13,14z"/><path d="M10 1 10 2 13.3 2 9 6.3 9.7 7 14 2.7 14 6 15 6 15 1z"/>'],  // launch @16px
  recent: ['0 0 32 32', '<path d="M20.59 22 15 16.41 15 7 17 7 17 15.58 22 20.59 20.59 22z"/><path d="M16,2A13.94,13.94,0,0,0,6,6.23V2H4v8h8V8H7.08A12,12,0,1,1,4,16H2A14,14,0,1,0,16,2Z"/>'],  // recently-viewed @32px
  arrowRight: ['0 0 16 16', '<path d="M9.3 3.7 13.1 7.5 1 7.5 1 8.5 13.1 8.5 9.3 12.3 10 13 15 8 10 3z"/>'],  // arrow--right @16px
  warning: ['0 0 16 16', '<path d="M8,1C4.2,1,1,4.2,1,8s3.2,7,7,7s7-3.1,7-7S11.9,1,8,1z M7.5,4h1v5h-1C7.5,9,7.5,4,7.5,4z M8,12.2	c-0.4,0-0.8-0.4-0.8-0.8s0.3-0.8,0.8-0.8c0.4,0,0.8,0.4,0.8,0.8S8.4,12.2,8,12.2z"/><path d="M7.5,4h1v5h-1C7.5,9,7.5,4,7.5,4z M8,12.2c-0.4,0-0.8-0.4-0.8-0.8s0.3-0.8,0.8-0.8	c0.4,0,0.8,0.4,0.8,0.8S8.4,12.2,8,12.2z" data-icon-path="inner-path" opacity="0"/>'],  // warning--filled @16px
  check: ['0 0 16 16', '<path d="M8,1C4.1,1,1,4.1,1,8c0,3.9,3.1,7,7,7s7-3.1,7-7C15,4.1,11.9,1,8,1z M7,11L4.3,8.3l0.9-0.8L7,9.3l4-3.9l0.9,0.8L7,11z"/><path d="M7,11L4.3,8.3l0.9-0.8L7,9.3l4-3.9l0.9,0.8L7,11z" data-icon-path="inner-path" opacity="0"/>'],  // checkmark--filled @16px
  fail: ['0 0 16 16', '<path d="M8,1C4.1,1,1,4.1,1,8s3.1,7,7,7s7-3.1,7-7S11.9,1,8,1z M10.7,11.5L8,8.8l-2.7,2.7l-0.8-0.8L7.2,8L4.5,5.3l0.8-0.8L8,7.2	l2.7-2.7l0.8,0.8L8.8,8l2.7,2.7L10.7,11.5z"/><path d="M10.7,11.5L8,8.8l-2.7,2.7l-0.8-0.8L7.2,8L4.5,5.3l0.8-0.8L8,7.2l2.7-2.7l0.8,0.8L8.8,8	l2.7,2.7L10.7,11.5z" data-icon-path="inner-path" opacity="0"/>'],  // misuse @16px
  none: ['0 0 32 32', '<path d="M8 15H24V17H8z"/>'],  // subtract @32px
  time: ['0 0 20 20', '<path d="M10,19c-5,0-9-4-9-9s4-9,9-9s9,4,9,9S15,19,10,19z M10,2.3c-4.3,0-7.7,3.5-7.7,7.7s3.5,7.7,7.7,7.7s7.7-3.5,7.7-7.7	S14.3,2.3,10,2.3z"/><path d="M13 13.9 9.4 10.3 9.4 4 10.6 4 10.6 9.7 13.9 13z"/>'],  // time @20px
  star: ['0 0 16 16', '<path d="M8,1L5.7,5.6L0.6,6.3l3.7,3.6L3.5,15L8,12.6l4.6,2.4l-0.9-5.1l3.7-3.6l-5.1-0.7L8,1z"/>'],  // star--filled @16px
  user: ['0 0 16 16', '<path d="M8,1C4.1,1,1,4.1,1,8s3.1,7,7,7s7-3.1,7-7S11.9,1,8,1z M5,13.2v-1.5c0-0.9,0.6-1.6,1.5-1.7h3c0.9,0.1,1.5,0.8,1.5,1.7v1.5	C9.1,14.3,6.9,14.3,5,13.2L5,13.2z M12,12l0-0.8c0-0.9-1.1-2.1-2.5-2.2h-3C5.1,9.1,4,10.3,4,11.7l0,0.5v0.3c-2.5-2.2-2.7-6-0.5-8.5	s6-2.7,8.5-0.5s2.7,6,0.5,8.5c-0.1,0.2-0.3,0.3-0.5,0.5V12z"/><path d="M8,3C6.6,3,5.5,4.1,5.5,5.5S6.6,8,8,8s2.5-1.1,2.5-2.5S9.4,3,8,3z M8,7C7.2,7,6.5,6.3,6.5,5.5S7.2,4,8,4s1.5,0.7,1.5,1.5	S8.8,7,8,7z"/>'],  // user--avatar @16px
  problem: ['0 0 32 32', '<path d="M25.7,9.3l-7-7C18.5,2.1,18.3,2,18,2H8C6.9,2,6,2.9,6,4v24c0,1.1,0.9,2,2,2h16c1.1,0,2-0.9,2-2V10C26,9.7,25.9,9.5,25.7,9.3	z M18,4.4l5.6,5.6H18V4.4z M24,28H8V4h8v6c0,1.1,0.9,2,2,2h6V28z"/><path d="M10 22H22V24H10z"/><path d="M10 16H22V18H10z"/>'],  // document @32px
  official: ['0 0 32 32', '<path d="M26,2H8A2,2,0,0,0,6,4V8H4v2H6v5H4v2H6v5H4v2H6v4a2,2,0,0,0,2,2H26a2,2,0,0,0,2-2V4A2,2,0,0,0,26,2Zm0,26H8V24h2V22H8V17h2V15H8V10h2V8H8V4H26Z"/><path d="M14 8H22V10H14z"/><path d="M14 15H22V17H14z"/><path d="M14 22H22V24H14z"/>'],  // catalog @32px
  userlist: ['0 0 32 32', '<path d="M19 10H26V12H19z"/><path d="M19 15H26V17H19z"/><path d="M19 20H26V22H19z"/><path d="M28,5H4A2.002,2.002,0,0,0,2,7V25a2.0023,2.0023,0,0,0,2,2H28a2.0027,2.0027,0,0,0,2-2V7A2.0023,2.0023,0,0,0,28,5ZM4,7H15V25H4ZM17,25V7H28l.002,18Z"/>'],  // notebook @32px
  reset: ['0 0 16 16', '<path d="M13,9c0,2.8-2.2,5-5,5s-5-2.2-5-5s2.2-5,5-5h3.1L9.3,5.8L10,6.5l3-3l-3-3L9.3,1.2L11.1,3H8C4.7,3,2,5.7,2,9s2.7,6,6,6	s6-2.7,6-6H13z"/>'],  // restart @16px

  // 认证图标按洛谷的语义绘制，在 16px 的行内图标位显示。
  ccf: ['0 0 20 20',
    '<path d="M10 0 12.4 1.7 15.4 1.6 16.7 4.3 19.1 6 18.7 9 20 11.6 18 13.8 17.3 16.7 14.4 17.3 12.4 19.5 10 18.6 7.6 19.5 5.6 17.3 2.7 16.7 2 13.8 0 11.6 1.3 9 .9 6 3.3 4.3 4.6 1.6 7.6 1.7Z"/>' +
    '<path d="m5.5 10 3 3 6-6" fill="none" stroke="var(--rating-ink)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>'],
  xcpc: ['0 0 20 20',
    '<path d="M17 7c0 4-3.5 8.4-7 8.4S3 11 3 7a7 7 0 1 1 14 0ZM10 14.5l2.1 3H7.9Z"/>' +
    '<path d="M10 17q0 2-2.6 2.4" fill="none" stroke="currentColor" stroke-width="1.2"/>' +
    '<path d="M5.1 7.3a5 5 0 0 1 4.6-5.1c.65-.05.85.77.27 1.04A6.2 6.2 0 0 0 6.2 7.5c-.17.63-1.08.5-1.1-.2Z" fill="#fff"/>'],
};

// 占位符图标
const PLACEHOLDER = [
  '0 0 16 16',
  '<path d="M1.5 1.5H14.5V14.5H1.5Z" fill="none" stroke="currentColor"/>' +
    '<path d="M2 2L14 14M14 2L2 14" stroke="currentColor"/>',
];

// 图标组件
function icon(name, options) {
  const opts = options || {};
  const entry = RAW[name] || PLACEHOLDER;
  const size = opts.size || 16;
  const cls = 'lsaw-icon' + (opts.className ? ' ' + opts.className : '');
  return (
    '<svg class="' + cls + '" xmlns="http://www.w3.org/2000/svg" viewBox="' + entry[0] +
    '" width="' + size + '" height="' + size + '" fill="currentColor" aria-hidden="true" focusable="false">' +
    entry[1] + '</svg>'
  );
}

const iconNames = Object.keys(RAW);

// ---------------------------------------------------------------- src/styles.js
// Carbon White / Gray 10 and Gray 100 / Gray 90 share Luogu’s semantic accent colors.
// All sizes are local to the shadow root, independent of the site's root font size.
const LSAW_CSS = `
:host {
  all: initial;
  --lsaw-bg: #f4f4f4;
  --lsaw-layer: #fff;
  --lsaw-hover: #e8e8e8;
  --lsaw-border: #e0e0e0;
  --lsaw-strong: #8d8d8d;
  --lsaw-text: #161616;
  --lsaw-secondary: #525252;
  --lsaw-subtle: #6f6f6f;
  --lsaw-blue: #0f62fe;
  --lsaw-blue-hover: #0043ce;
  --lsaw-selected: #edf5ff;
  --lsaw-highlight: #0043ce;
  --lsaw-success: #198038;
  --lsaw-danger: #da1e28;
  --lsaw-danger-bg: #fff1f1;
  --lsaw-keyline: #c6c6c6;
  --lsaw-tint: 18%;
  --lsaw-ink: 50%;
  --lsaw-ink-base: #000;
  --lsaw-user-ink: 54%;
  --lsaw-grey-3: var(--lfe-color--grey-3, #bfbfbf);
  --lsaw-pink-3: var(--lfe-color--pink-3, #fe4c61);
  --lsaw-orange-3: var(--lfe-color--orange-3, #f39c11);
  --lsaw-gold-3: var(--lfe-color--gold-3, #ffc116);
  --lsaw-green-3: var(--lfe-color--green-3, #52c41a);
  --lsaw-cyan-3: var(--lfe-color--cyan-3, #13c2c2);
  --lsaw-blue-3: var(--lfe-color--blue-3, #3498db);
  --lsaw-purple-3: var(--lfe-color--purple-3, #9d3dcf);
  --lsaw-lapis-4: var(--lfe-color--lapis-4, #0e1d69);
  --lsaw-yellow-4: var(--lfe-color--yellow-4, #ad8b00);
  --lsaw-focus: #0f62fe;
  --lsaw-pie-rest: #e0e0e0;
  --lsaw-gutter: 24px;
  --lsaw-row-height: 44px;
  color-scheme: light;
  color: var(--lsaw-text);
  font: 400 14px/20px "LSAW Plex SC", "IBM Plex Sans SC", "IBM Plex Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
  letter-spacing: .16px;
  text-align: left;
}

:host([data-theme="dark"]) {
  color-scheme: dark;
  --lsaw-bg: #161616;
  --lsaw-layer: #262626;
  --lsaw-hover: #333;
  --lsaw-border: #393939;
  --lsaw-text: #f4f4f4;
  --lsaw-secondary: #c6c6c6;
  --lsaw-subtle: #a8a8a8;
  --lsaw-blue: #78a9ff;
  --lsaw-blue-hover: #a6c8ff;
  --lsaw-selected: #1c3558;
  --lsaw-highlight: #a6c8ff;
  --lsaw-success: #42be65;
  --lsaw-danger: #ff8389;
  --lsaw-danger-bg: #3b2123;
  --lsaw-keyline: #525252;
  --lsaw-focus: #fff;
  --lsaw-pie-rest: #525252;
  --lsaw-tint: 16%;
  --lsaw-ink: 75%;
  --lsaw-ink-base: #fff;
  --lsaw-user-ink: 78%;
  --lsaw-blue-3: var(--lfe-color--blue-3, #60abe0);
  --lsaw-purple-3: var(--lfe-color--purple-3, #c982ea);
  --lsaw-lapis-4: var(--lfe-color--lapis-4, #92a6ec);
}

*, *::after, *::before { box-sizing: border-box; }
[hidden] { display: none !important; }
h2, h3, p { margin: 0; font: inherit; }
button, input { margin: 0; font: inherit; letter-spacing: inherit; color: inherit; border-radius: 0; }
button, a { color: inherit; cursor: pointer; text-decoration: none; }
button { background: none; padding: 0; border: 0; }
button:disabled { color: var(--lsaw-subtle); cursor: default; }
:focus-visible { outline: 2px solid var(--lsaw-focus); outline-offset: -2px; }
.lsaw-icon { display: block; flex: none; }
.lsaw-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* The input stays put as short lists grow or are replaced with skeletons. */
.lsaw-overlay {
  --max-height: 656px;
  position: fixed;
  inset: 0;
  margin: clamp(16px, (100dvh - var(--max-height)) / 2, 16dvh) auto auto;
  padding: 0;
  width: min(736px, 100% - 32px);
  max-width: none;
  max-height: calc(100dvh - 32px);
  overflow: hidden;
  color: var(--lsaw-text);
  background: var(--lsaw-layer);
  border: 0;
  box-shadow: 0 12px 32px rgba(0, 0, 0, .2);
}
.lsaw-overlay::backdrop { background: rgba(22, 22, 22, .50); }
:host([data-theme="dark"]) .lsaw-overlay { outline: 1px solid var(--lsaw-border); }
:host([data-theme="dark"]) .lsaw-overlay::backdrop { background: rgba(0, 0, 0, .65); }
.lsaw-overlay[open] { animation: lsaw-open .15s cubic-bezier(.2, 0, .38, .9); }
@keyframes lsaw-open {
  from { opacity: 0; transform: translateY(-8px); }
}
.lsaw-panel, .lsaw-settings {
  display: flex;
  flex-direction: column;
  max-height: min(var(--max-height), 100dvh - 32px);
}
.lsaw-body, .lsaw-options {
  flex: 1 1 auto;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--lsaw-keyline) transparent;
}

/* Search */
.lsaw-toolbar, .lsaw-field, .lsaw-icon-btn {
  display: flex;
  align-items: center;
}
.lsaw-toolbar {
  flex: none;
  background: #161616;
  color: #f4f4f4;
  --lsaw-focus: #fff;
}
.lsaw-field {
  flex: auto;
  min-width: 0;
  height: 48px;
  padding-left: var(--lsaw-gutter);
  gap: 12px;
  background: #262626;
}
.lsaw-field:has(input:focus) { box-shadow: inset 0 -2px #78a9ff; }
.lsaw-input {
  appearance: none;
  flex: 1;
  min-width: 0;
  height: 100%;
  font-size: 14px;
  line-height: 18px;
  background: none;
  border: 0;
  outline: 0;
  padding: 0;
  caret-color: #a6c8ff;
}
.lsaw-input::placeholder { opacity: 1; color: #c6c6c6; }
.lsaw-input::-webkit-search-cancel-button { display: none; }
.lsaw-icon-btn {
  flex: none;
  justify-content: center;
  width: 48px;
  height: 48px;
}
.lsaw-toolbar [data-close] { width: 72px; }
.lsaw-toolbar .lsaw-icon-btn:hover { background: #393939; color: #fff; }
[data-clear] { color: #c6c6c6; }

/* Line tabs */
.lsaw-tabs {
  flex: none;
  display: flex;
}
.lsaw-tabs button {
  display: flex;
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--lsaw-secondary);
  white-space: nowrap;
  /* Draw the indicator outside the flex sizing calculation. */
  background: linear-gradient(var(--lsaw-indicator, var(--lsaw-border)) 0 0) bottom / 100% 2px no-repeat;
}
.lsaw-tabs [aria-selected="false"]:hover {
  --lsaw-indicator: var(--lsaw-strong);
  color: var(--lsaw-text);
}
.lsaw-tabs [aria-selected="true"] {
  --lsaw-indicator: var(--lsaw-blue);
  color: var(--lsaw-text);
  font-weight: 600;
}
.lsaw-count {
  font-size: 12px;
  font-weight: 400;
  color: var(--lsaw-secondary);
  font-variant-numeric: tabular-nums;
}
.lsaw-count:empty { display: none; }
[aria-selected="true"] .lsaw-count { color: var(--lsaw-blue); font-weight: 600; }

/* Section headers, list rows and links */
.lsaw-cluster-head, .lsaw-row, .lsaw-notice, .lsaw-widen, .lsaw-footer {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 var(--lsaw-gutter);
}
.lsaw-cluster-head {
  min-height: 40px;
  font-size: 12px;
  color: var(--lsaw-secondary);
  background: var(--lsaw-bg);
}
.lsaw-cluster-head h2 {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: var(--lsaw-text);
  font-weight: 600;
}
.lsaw-cluster-head .lsaw-count { display: none; }
.lsaw-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 32px;
  /* Leave 4px between the inset 2px focus ring and either end of the link. */
  padding-inline: 6px;
  margin-inline: -6px;
  color: var(--lsaw-blue);
  white-space: nowrap;
}
.lsaw-link:hover:enabled, a.lsaw-link:hover { color: var(--lsaw-blue-hover); text-decoration: underline; }
.lsaw-cluster-head .lsaw-link, .lsaw-notice .lsaw-link { margin-left: auto; }
.lsaw-row {
  min-height: var(--lsaw-row-height);
  width: 100%;
  position: relative;
  gap: 12px;
  text-align: left;
  line-height: 18px;
  background: var(--lsaw-layer);
  transition: background .11s cubic-bezier(.2, 0, .38, .9);
}
/* The divider must never paint over either row's inset focus outline. */
.lsaw-row:not(:focus-visible, .is-active) + .lsaw-row:not(:focus-visible, .is-active)::before {
  content: "";
  height: 1px;
  position: absolute;
  top: 0;
  left: var(--lsaw-gutter);
  right: var(--lsaw-gutter);
  background: var(--lsaw-border);
}
.lsaw-row:hover { background: var(--lsaw-hover); }
.lsaw-row.is-active, .lsaw-row:focus-visible { background: var(--lsaw-selected); }
.lsaw-row.is-active:not(:focus-visible) { box-shadow: inset 3px 0 var(--lsaw-blue); }
.lsaw-row-icon { display: grid; place-items: center; flex: none; width: 16px; height: 16px; }
.lsaw-id, kbd {
  font: 400 12px/16px "IBM Plex Mono", Consolas, monospace;
  color: var(--lsaw-secondary);
  letter-spacing: .16px;
}
.lsaw-row-label, .lsaw-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.lsaw-row-label { flex: auto; text-spacing-trim: trim-start; }
.lsaw-row-label:has(.lsaw-identity) { display: flex; }
/* Keep the ID beside its title and leave the remaining space before the difficulty. */
.lsaw-row-label:has(+ .lsaw-pid) { flex-grow: 0; }
.lsaw-pid {
  flex: none;
  margin-inline-end: auto;
  max-width: 40%;
  overflow-wrap: anywhere;
  text-wrap: balance;
}
.lsaw-row-meta {
  display: inline-flex;
  gap: 16px;
  align-items: center;
  flex: none;
  max-width: 42%;
  font-size: 12px;
  color: var(--lsaw-secondary);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.lsaw-row mark { color: var(--lsaw-highlight); font-weight: 600; background: var(--lsaw-selected); }
.lsaw-identity {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 4px;
}
.lsaw-name {
  font-weight: 700;
  color: color-mix(in srgb, var(--user) var(--lsaw-user-ink), var(--lsaw-text));
}
.lsaw-name mark { color: inherit; font-weight: inherit; }
.lsaw-name.is-banned { text-decoration: line-through; }
.lsaw-rating { flex: none; }
.lsaw-row-badge, .lsaw-level {
  --accent: var(--level, var(--user));
  font-size: 12px;
  line-height: 24px;
  border-radius: 12px;
  padding: 0 8px;
  background: color-mix(in srgb, var(--accent) var(--lsaw-tint), var(--lsaw-layer));
  color: color-mix(in srgb, var(--accent) var(--lsaw-ink), var(--lsaw-ink-base));
}
.lsaw-row-badge {
  flex: none;
  max-width: min(10em, 42%);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 18px;
  padding: 0 6px;
  border-radius: 2px;
}
.lsaw-list-icon { color: var(--lsaw-subtle); }
.lsaw-pie {
  border-radius: 50%;
  background: var(--lsaw-pie-rest);
  mask: radial-gradient(circle, transparent 4px, #000 5px);
}
.lsaw-stars { display: inline-flex; gap: 4px; align-items: center; }
.lsaw-stars .lsaw-icon { color: var(--lsaw-subtle); }
.lsaw-widen {
  min-height: 48px;
  flex-wrap: wrap;
  gap: 0 16px;
  font-size: 12px;
  color: var(--lsaw-secondary);
  box-shadow: inset 0 1px var(--lsaw-border);
}
.lsaw-widen .lsaw-link { gap: 4px; }

/* Recent searches, blank, loading and failure states */
[data-recent] > svg { color: var(--lsaw-subtle); }
[data-recent] > svg:last-child { color: var(--lsaw-blue); visibility: hidden; }
[data-recent]:is(:hover, :focus-visible, .is-active) > svg { visibility: visible; }
.lsaw-state {
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 48px var(--lsaw-gutter);
  color: var(--lsaw-secondary);
  text-align: center;
  overflow-wrap: anywhere;
}
.lsaw-state h2 { color: var(--lsaw-text); font-size: 20px; line-height: 28px; max-width: 100%; }
.lsaw-state > svg { color: var(--lsaw-subtle); margin-bottom: 8px; }
.lsaw-examples { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 0 16px; }
.lsaw-examples .is-active { outline: 2px solid var(--lsaw-focus); outline-offset: 2px; }
.lsaw-state .is-error, .lsaw-notice > svg { color: var(--lsaw-danger); }
.lsaw-notice { background: var(--lsaw-danger-bg); border-left: 3px solid var(--lsaw-danger); min-height: 48px; gap: 8px; }
.lsaw-primary {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  padding: 0 16px;
  height: 48px;
  color: #fff;
  background: #0f62fe;
}
.lsaw-primary:hover { background: #0050e6; }
.lsaw-primary:focus-visible { box-shadow: inset 0 0 0 3px #fff; }
.lsaw-state .lsaw-primary { margin-top: 16px; }
.lsaw-skeleton-row {
  margin: 0 var(--lsaw-gutter);
  height: var(--lsaw-row-height);
  background:
    linear-gradient(var(--lsaw-border) 0 0) left center / 16px 16px no-repeat,
    linear-gradient(var(--lsaw-border) 0 0) 28px center / 45% 12px no-repeat,
    linear-gradient(var(--lsaw-border) 0 0) right center / 15% 12px no-repeat;
  animation: lsaw-pulse .8s ease-in-out alternate infinite;
}
.lsaw-skeleton-row:nth-child(odd) { background-size: 16px 16px, 60% 12px, 15% 12px; }
@keyframes lsaw-pulse { to { opacity: .45; } }

/* Keyboard hints and settings */
.lsaw-footer {
  flex: none;
  min-height: 48px;
  justify-content: space-between;
  padding-right: 0;
  background: var(--lsaw-bg);
  box-shadow: inset 0 1px var(--lsaw-border);
  color: var(--lsaw-secondary);
  font-size: 12px;
}
.lsaw-keys, .lsaw-keys > span, [data-open-settings] {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.lsaw-keys { gap: 20px; }
.lsaw-summary { display: none; }
.lsaw-keys kbd {
  padding: 0 4px;
  min-width: 20px;
  line-height: 18px;
  text-align: center;
  background: var(--lsaw-layer);
  border: 1px solid var(--lsaw-keyline);
  border-radius: 2px;
}
.lsaw-keys kbd + kbd { margin-left: -4px; }
[data-open-settings] { height: 48px; padding: 0 var(--lsaw-gutter); }
[data-open-settings]:hover, .lsaw-settings .lsaw-icon-btn:hover { background: var(--lsaw-hover); color: var(--lsaw-text); }
.lsaw-overlay:has(.lsaw-panel[hidden]) {
  width: min(464px, 100% - 32px);
  margin: auto;
  background: var(--lsaw-bg);
}
.lsaw-settings header, .lsaw-settings footer, .lsaw-setting {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.lsaw-settings header { min-height: 60px; padding: 0 8px 0 var(--lsaw-gutter); }
.lsaw-settings h2 { font-size: 20px; line-height: 28px; }
.lsaw-settings h3 { font-weight: 600; }
.lsaw-settings p { font-size: 12px; color: var(--lsaw-secondary); margin: 4px 0 16px; }
.lsaw-options { padding: 16px var(--lsaw-gutter) 32px; }
.lsaw-numbers { display: flex; gap: 16px; margin-bottom: 24px; }
.lsaw-number { flex: 1; min-width: 0; font-size: 12px; color: var(--lsaw-secondary); }
.lsaw-number input {
  display: block;
  width: 100%;
  height: 40px;
  border: none;
  border-bottom: 1px solid var(--lsaw-strong);
  padding: 0 12px 0 16px;
  margin-top: 8px;
  background: var(--lsaw-layer);
  font-size: 14px;
  color: var(--lsaw-text);
}
.lsaw-number input:focus { outline: 2px solid var(--lsaw-focus); outline-offset: -2px; }
.lsaw-setting { min-height: 52px; box-shadow: inset 0 1px var(--lsaw-border); position: relative; cursor: pointer; }
.lsaw-setting input { position: absolute; right: 0; width: 48px; height: 32px; opacity: 0; cursor: pointer; }
.lsaw-switch {
  width: 48px;
  height: 24px;
  padding: 3px;
  border-radius: 16px;
  background: var(--lsaw-subtle);
  pointer-events: none;
}
.lsaw-switch::before {
  content: "";
  display: block;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: white;
  transition: transform .15s ease;
}
.lsaw-setting input:checked + .lsaw-switch { background: #198038; }
.lsaw-setting input:checked + .lsaw-switch::before { transform: translateX(24px); }
.lsaw-setting input:focus-visible + .lsaw-switch { outline: 2px solid var(--lsaw-focus); outline-offset: 2px; }
.lsaw-settings footer {
  padding-left: var(--lsaw-gutter);
  border-top: 1px solid var(--lsaw-border);
  font-size: 12px;
  color: var(--lsaw-secondary);
}
.lsaw-settings .lsaw-primary { width: 50%; height: 56px; font-size: 14px; }

/* Launcher */
.lsaw-entrance {
  position: fixed;
  z-index: 2147482999;
  right: 24px;
  bottom: 24px;
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  color: var(--lsaw-secondary);
  background: var(--lsaw-layer);
  border: 1px solid var(--lsaw-border);
  box-shadow: 0 2px 6px rgba(0,0,0,.12);
}
.lsaw-entrance:hover { background: var(--lsaw-hover); color: var(--lsaw-text); }
.lsaw-entrance:active { background: var(--lsaw-border); }
.lsaw-entrance:focus-visible { outline-offset: 2px; }
.lsaw-entrance span {
  display: none;
  position: absolute;
  right: calc(100% + 8px);
  white-space: nowrap;
  font-size: 12px;
  color: #fff;
  background: #393939;
  padding: 8px 16px;
}
.lsaw-entrance kbd { color: #fff; margin-left: 8px; }
.lsaw-entrance:is(:hover, :focus-visible) span { display: block; }
.lsaw-entrance:has(+ dialog[open]) { visibility: hidden; }

@media (max-width: 600px) {
  :host { --lsaw-gutter: 16px; --lsaw-row-height: 48px; }
  .lsaw-overlay, .lsaw-overlay:has(.lsaw-panel[hidden]) { margin: 0; width: 100%; max-height: 100dvh; }
  .lsaw-panel, .lsaw-settings { height: 100dvh; max-height: none; }
  .lsaw-toolbar [data-close] { width: 60px; }
  .lsaw-toolbar, .lsaw-settings header { padding-top: env(safe-area-inset-top); }
  .lsaw-footer, .lsaw-settings footer { padding-bottom: env(safe-area-inset-bottom); }
  .lsaw-tabs button { flex: auto; gap: 0; height: 48px; }
  .lsaw-tabs .lsaw-count { display: none; }
  .lsaw-cluster-head .lsaw-count { display: inline; }
  .lsaw-row-meta { gap: 8px; max-width: 38%; }
  /* Give the author and their badges a full line on narrow screens. */
  .lsaw-row:has(.lsaw-row-meta .lsaw-identity) {
    display: grid;
    grid-template-columns: 16px minmax(0, 1fr);
    gap: 4px 12px;
    align-content: center;
    padding-block: 10px;
  }
  .lsaw-row-meta:has(.lsaw-identity) {
    grid-column: 2;
    max-width: none;
    justify-content: space-between;
  }
  .lsaw-level { line-height: 20px; }
  .lsaw-keys { gap: 12px; }
  .lsaw-widen { padding-block: 8px; }
  .lsaw-widen > span { flex-basis: 100%; }
  .lsaw-entrance { right: 16px; bottom: 16px; }
}
@media (max-width: 480px), (pointer: coarse) {
  .lsaw-keys { display: none; }
  .lsaw-summary { display: block; }
  .lsaw-input, .lsaw-settings input[type="number"] { font-size: 16px; }
}
@media (max-width: 480px) {
  .lsaw-row:has(.lsaw-pid) {
    display: grid;
    grid-template-columns: 16px minmax(0, 1fr) auto;
    align-content: center;
    gap: 2px 12px;
    padding-block: 10px;
  }
  .lsaw-row:has(.lsaw-pid) .lsaw-row-icon { grid-area: 1 / 1 / 3; }
  .lsaw-row:has(.lsaw-pid) .lsaw-row-label { grid-area: 1 / 2; }
  .lsaw-pid { grid-area: 2 / 2; max-width: 100%; }
  .lsaw-pid ~ .lsaw-row-meta { grid-area: 1 / 3 / 3; max-width: none; }
  .lsaw-row:has(.lsaw-row-label .lsaw-identity) {
    display: grid;
    grid-template-columns: 16px minmax(0, 1fr);
    gap: 2px 12px;
    align-content: center;
    padding-block: 8px;
  }
  .lsaw-row-label:has(.lsaw-identity) + .lsaw-row-meta { grid-column: 2; max-width: none; }
  a.lsaw-row .lsaw-row-label:not(:has(.lsaw-name)) {
    white-space: normal;
    overflow-wrap: anywhere;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before { animation: none !important; transition: none !important; }
}
`;

// ---------------------------------------------------------------- src/config.js
// 在 localStorage 中存储的键名
const STORAGE_KEY_SETTINGS = 'lsaw_settings';
const STORAGE_KEY_RECENT = 'lsaw_recent';

// 切换搜索面板的快捷键
const TOGGLE_SHORTCUT_KEY = ';';
const RECENT_LIMIT = 8;
const PREVIEW_LIMIT = 3;

// 默认设置
const SETTINGS_DEFAULTS = {
  problemDisplayNumber: 20,
  listDisplayNumber: 10,
  rememberSearches: true,
  openInNewTab: true,
};

// 搜索范围
const SEARCH_SCOPES = [
  { key: 'all', label: '全部', icon: 'search', hint: '搜索题号、题名、用户或题单', examples: ['P1001', '线段树', 'kkksc03'] },
  { key: 'problem', label: '题目', icon: 'problem', hint: '搜索题号或题名', examples: ['P1001', '最短路', '背包'] },
  { key: 'user', label: '用户', icon: 'user', hint: '搜索用户名或 UID', examples: ['kkksc03', 'Limit'] },
  { key: 'official', label: '官方题单', icon: 'official', hint: '搜索官方题单', examples: ['动态规划', '数据结构', '图论'] },
  { key: 'userlist', label: '用户题单', icon: 'userlist', hint: '搜索精选用户题单', examples: ['线段树', '背包', '树上算法'] },
];

// /_lfe/config → ProblemDifficulty，按 id 排列。颜色沿用洛谷的主题令牌。
const PROBLEM_LEVELS = [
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
const SUBMISSION_STATES = {
  unknown: { color: 'subtle', icon: 'problem', label: '未提供提交状态' },
  none: { color: 'strong', icon: 'none', label: '未提交' },
  failed: { color: 'danger', icon: 'fail', label: '未通过' },
  accepted: { color: 'success', icon: 'check', label: '已通过' },
};

// 用户颜色
const USER_COLORS = {
  Gray: 'grey-3',
  Red: 'pink-3',
  Orange: 'orange-3',
  Green: 'green-3',
  Blue: 'blue-3',
  Purple: 'purple-3',
  Cheater: 'yellow-4',
};

// 题目类型，用于筛选题目
const PROBLEM_TYPES = 'all';

// 服务器响应头
const CONTENT_HEADERS = {
  'x-luogu-type': 'content-only',
  'x-lentille-request': 'content-only',
  'Accept': 'application/json, text/plain, */*',
};

// ---------------------------------------------------------------- src/store.js
// 存储用户设置和最近搜索记录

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
function getSettings() {
  if (settingsCache) return settingsCache;
  const stored = readJson(STORAGE_KEY_SETTINGS, {});
  settingsCache = Object.assign({}, SETTINGS_DEFAULTS, stored);
  return settingsCache;
}

// 更新用户设置
function updateSetting(key, value) {
  const settings = getSettings();
  settings[key] = value;
  writeJson(STORAGE_KEY_SETTINGS, settings);
  return settings;
}

// 获取最近搜索记录
function getRecentSearches() {
  if (!recentCache) {
    const stored = readJson(STORAGE_KEY_RECENT, []);
    recentCache = Array.isArray(stored) ? stored.filter((item) => typeof item === 'string') : [];
  }
  return recentCache;
}

// 添加最近搜索记录
function pushRecentSearch(keyword) {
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
function clearRecentSearches() {
  recentCache = [];
  writeJson(STORAGE_KEY_RECENT, recentCache);
  return recentCache;
}

// ---------------------------------------------------------------- src/api.js
// 洛谷 API 访问，加上 payload 形状的归一化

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
function normalizeProblem(record) {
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
function normalizeTraining(record, acceptedCount) {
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
function normalizeUser(record) {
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
async function searchUsers(keyword, options) {
  const url = '/api/user/search?keyword=' + encodeURIComponent(keyword);
  const payload = await fetchJson(url, options);
  if (!Array.isArray(payload?.users)) throw new Error('缺少洛谷用户列表');
  const items = payload.users.filter(Boolean).map(normalizeUser);
  return { count: items.length, items, exact: false };
}

// 搜索问题
async function searchProblems(keyword, options) {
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
function clearTrainingProgress() {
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

async function searchTrainings(keyword, type, options = {}) {
  if (type === 'official') return searchOfficial(keyword, options);
  const { count, items } = await trainingPage({ keyword, page: options.page || 1, type }, options);
  return { count, items };
}

// ---------------------------------------------------------------- src/format.js
// 用于格式化数据的辅助函数

const ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

// 对 HTML 字符串进行转义
function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);
}

// 格式化日期
function formatDate(seconds, pattern) {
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

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// 百分比颜色
function percentColor(ratio, opacity) {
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
function userColor(color) {
  return Object.hasOwn(USER_COLORS, color) ? USER_COLORS[color] : USER_COLORS.Gray;
}

// 问题难度
function difficultyInfo(value) {
  const index = typeof value === 'string' ? Number(value) : value;
  return Number.isInteger(index) && PROBLEM_LEVELS[index] || PROBLEM_LEVELS[0];
}

// 提交状态
function submissionInfo(problem) {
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
function compactNumber(value) {
  const n = Number(value) || 0;
  if (n < 10000) return String(n);
  return (n / 10000).toFixed(n < 100000 ? 1 : 0) + '万';
}

// ---------------------------------------------------------------- src/results.js
function problemListHref(keyword) {
  return '/problem/list?keyword=' + encodeURIComponent(keyword) +
    '&page=1&type=' + encodeURIComponent(PROBLEM_TYPES);
}

function trainingListHref(keyword, type) {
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

function renderUserCard(user, keyword) {
  const leading = `<span class="lsaw-row-icon" style="color:var(--lsaw-${userColor(user.color)})">${icon('user')}</span>`;
  const meta = `<span class="lsaw-id">UID ${escapeHtml(user.uid)}</span>`;
  return resultRow('/user/' + user.uid, leading, userLabel(user, keyword), meta, user.name);
}

function renderProblemCard(problem, keyword) {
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

function renderTrainingCard(training, variant, keyword) {
  const author = training.provider ? userLabel(training.provider) : '';
  const size = `<span>${compactNumber(training.problemCount)} 题</span>`;
  const progress = training.accepted == null ? size
    : `<span title="通过题数 / 总题数">${escapeHtml(training.accepted)} / ${escapeHtml(training.problemCount)}</span>`;
  const meta = variant === 'userlist' ? author + size
    : `${progress}<span class="lsaw-stars" title="收藏人数">${icon('star', { size: 14 })}${compactNumber(training.markCount)}</span>`;
  return resultRow('/training/' + training.id, trainingPie(training, variant), highlight(training.name, keyword), meta, training.name);
}

function renderCluster(cluster) {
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

function renderWidenLinks(keyword) {
  const links = [
    ['题目', problemListHref(keyword)],
    ['用户题单', trainingListHref(keyword, 'select')],
    ['浏览官方题单', trainingListHref(keyword, 'official')],
  ];
  return `<div class="lsaw-widen"><span>前往洛谷</span>
    ${links.map(([label, href]) => `<a class="lsaw-link" href="${escapeHtml(href)}">${label}${icon('launch', { size: 14 })}</a>`).join('')}
  </div>`;
}

function renderEmptyState(keyword, scoped = false) {
  return `<div class="lsaw-state">
    ${icon('search', { size: 32 })}
    <h2>没有找到“${escapeHtml(keyword)}”</h2>
    <p>试试更短的关键词，或检查题号是否正确。</p>
    ${scoped ? `<button type="button" class="lsaw-link" data-more="all">搜索全部分类${icon('arrowRight')}</button>` : ''}
  </div>${renderWidenLinks(keyword)}`;
}

function renderErrorState() {
  return `<div class="lsaw-state" role="alert">
    ${icon('warning', { size: 32, className: 'is-error' })}
    <h2>搜索失败</h2>
    <p>暂时无法连接到洛谷，请检查网络后重试。</p>
    <button type="button" class="lsaw-primary" data-retry>重试${icon('reset')}</button>
  </div>`;
}

function renderLoadingState() {
  return `<div class="lsaw-skeleton" aria-hidden="true">
    <div class="lsaw-cluster-head">正在搜索…</div>
    ${'<div class="lsaw-skeleton-row"></div>'.repeat(3)}
  </div>`;
}

function renderIdleState(scope = 'all') {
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

function renderRecentState(recent) {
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

// ---------------------------------------------------------------- src/settings.js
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
function settingsDialogMarkup() {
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

function mountSettingsDialog(settings, { onChange, onClose }) {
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

// ---------------------------------------------------------------- src/overlay.js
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
function adjacentScope(scope, step, input, activeIndex = -1) {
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

function mountSearchUI(shadow) {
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

// ---------------------------------------------------------------- src/fonts.js
// Register the local faces immediately. Keep IBM's unicode-range subsets for
// machines without Plex SC, resolving their relative URLs against jsDelivr.

const BASE = 'https://cdn.jsdelivr.net/npm/@ibm/plex-sans-sc@1.1.0/fonts/split/woff2/hinted/';
const CDN = BASE + 'IBMPlexSansSC-';
const WEIGHTS = ['Regular', 'SemiBold', 'Bold'];
const STYLE_ID = 'lsaw-font-faces';
const SWAP = 'font-style: normal;\n        font-display: swap;';

// Plex SC's Windows descent leaves extra space below the visible glyphs.
// Center 12–16px labels beside the icons under a private family name so the
// document-level @font-face rules leave the site's typography alone.
const PLEX_SC = `font-family: "LSAW Plex SC";
  ascent-override: 95%;
  descent-override: 20%;
  line-gap-override: 0%;`;
const LOCAL_FACES = `
  @font-face { ${PLEX_SC} font-weight: 400; src: local("IBM Plex Sans SC"), local("IBMPlexSansSC"); }
  @font-face { ${PLEX_SC} font-weight: 600; src: local("IBM Plex Sans SC SmBld"), local("IBMPlexSansSC-SmBld"), local("IBM Plex Sans SC SemiBold"); }
  @font-face { ${PLEX_SC} font-weight: 700; src: local("IBM Plex Sans SC Bold"), local("IBMPlexSansSC-Bold"); }
`;

let loading = null;

function rewrite(css) {
  return css
    .replace(/font-family:\s*[^;]+;/g, PLEX_SC)
    .replace(/font-style:\s*normal;/g, SWAP)
    .replace(/url\("IBMPlexSansSC-/g, 'url("' + BASE + 'IBMPlexSansSC-');
}

function loadFontFaces() {
  if (loading || document.getElementById(STYLE_ID)) return loading;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = LOCAL_FACES;
  (document.head || document.documentElement).appendChild(style);

  loading = Promise.all(WEIGHTS.map(function (weight) {
    return fetch(CDN + weight + '.css')
      .then(function (response) { return response.ok ? response.text() : ''; })
      .catch(function () { return ''; });
  })).then(function (sheets) {
    // Among otherwise matching @font-face rules the last one has priority.
    const remote = sheets.filter(Boolean).map(rewrite).join('\n');
    if (remote) style.prepend(remote + '\n');
  });
  return loading;
}

// ---------------------------------------------------------------- src/main.js
// 入口文件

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

})();

/*
MIT License

Copyright (c) 2022-2026 tiger2005

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/

/* @carbon/icons 11.90.0 — Copyright 2015 IBM Corp.
 * Adapted SVG wrappers and names. The following license applies to Carbon icons.
                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "{}"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright 2015 IBM Corp.

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.

*/
