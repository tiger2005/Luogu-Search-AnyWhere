// Carbon White / Gray 10 and Gray 100 / Gray 90 share Luogu’s semantic accent colors.
// All sizes are local to the shadow root, independent of the site's root font size.
export const LSAW_CSS = `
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
