// polish.js v1.0.0 — drop-in UI enhancer for plain HTML/CSS/JS sites (MIT)

(() => {
  'use strict';

  if (window.__POLISH_UI__) return;
  window.__POLISH_UI__ = true;

  const ac = new AbortController();
  const { signal } = ac;
  const STORAGE_KEY = 'polish_ui_v1';
  const STYLE_ID = 'polish-ui-styles';

  const ACCENTS = {
    indigo:  { hex: '#6366f1', light: '#818cf8' },
    blue:    { hex: '#2563eb', light: '#3b82f6' },
    emerald: { hex: '#10b981', light: '#34d399' },
    rose:    { hex: '#f43f5e', light: '#fb7185' },
    amber:   { hex: '#f59e0b', light: '#fbbf24' },
    violet:  { hex: '#8b5cf6', light: '#a78bfa' },
  };

  const scriptEl =
    document.currentScript ||
    Array.from(document.scripts).find((s) => (s.src || '').includes('polish.js'));

  const attr = (name, fallback) => {
    const val = scriptEl?.getAttribute(`data-${name}`);
    return val && val.trim() ? val.trim().toLowerCase() : fallback;
  };

  const persist = attr('persist', 'on') !== 'off';

  const readStore = () => {
    if (!persist) return {};
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  };

  const writeStore = () => {
    if (!persist) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme: state.theme,
          layout: state.layout,
          accent: state.accent,
          motion: state.motion,
          sound: state.sound,
        })
      );
    } catch {}
  };

  const saved = readStore();
  const state = {
    theme: saved.theme || attr('theme', 'linear'),
    layout: saved.layout || attr('layout', 'floating'),
    accent: saved.accent || attr('accent', 'indigo'),
    motion: saved.motion !== undefined ? saved.motion : attr('motion', 'on') !== 'off',
    sound: saved.sound !== undefined ? saved.sound : attr('sound', 'on') !== 'off',
    panel: attr('panel', 'on') !== 'off',
    fonts: attr('fonts', 'on') !== 'off',
  };

  const reducedMotion = () => matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const finePointer = () => matchMedia?.('(hover: hover) and (pointer: fine)').matches;

  const getAccent = () => {
    if (ACCENTS[state.accent]) return ACCENTS[state.accent];
    if (/^#[0-9a-f]{3,8}$/i.test(state.accent)) return { hex: state.accent, light: state.accent };
    return ACCENTS.indigo;
  };

  let audioCtx = null;

  function beep(f1, f2, dur, peak, type = 'sine') {
    if (!state.sound) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    } catch {}
  }

  const sfx = {
    tick: () => beep(720, 340, 0.026, 0.036, 'triangle'),
    pop: () => beep(440, 660, 0.052, 0.034),
    swap: () => {
      beep(520, 680, 0.042, 0.028);
      setTimeout(() => beep(680, 880, 0.05, 0.022), 26);
    },
  };

  const THEMES = {
    linear: {
      mode: 'dark',
      bgBase: '#0a0c12',
      text: '#f3f4f6',
      muted: '#94a3b8',
      sidebar: 'rgba(15, 18, 28, 0.80)',
      dock: 'rgba(17, 20, 32, 0.88)',
      card: 'rgba(18, 21, 32, 0.78)',
      cardHover: 'rgba(23, 27, 41, 0.92)',
      code: 'rgba(10, 12, 20, 0.90)',
      border: 'rgba(255, 255, 255, 0.09)',
      borderHover: 'rgba(255, 255, 255, 0.20)',
      bevel: 'rgba(255, 255, 255, 0.10)',
      shadow: '0 1px 2px rgba(0,0,0,0.32), 0 8px 24px rgba(0,0,0,0.24)',
      shadowHover: '0 2px 6px rgba(0,0,0,0.38), 0 16px 36px rgba(0,0,0,0.34)',
      secBg: 'rgba(255, 255, 255, 0.07)',
      secText: '#e5e7eb',
      dangerBg: 'rgba(239, 68, 68, 0.13)',
      dangerText: '#f87171',
      dangerBorder: 'rgba(239, 68, 68, 0.26)',
      inputBg: 'rgba(11, 13, 20, 0.78)',
      inputText: '#f3f4f6',
      placeholder: '#64748b',
      navHover: 'rgba(255, 255, 255, 0.08)',
      rowHover: 'rgba(255, 255, 255, 0.035)',
    },
    apple: {
      mode: 'light',
      bgBase: '#f4f6fa',
      text: '#0f172a',
      muted: '#475569',
      sidebar: 'rgba(255, 255, 255, 0.82)',
      dock: 'rgba(255, 255, 255, 0.88)',
      card: 'rgba(255, 255, 255, 0.90)',
      cardHover: '#ffffff',
      code: 'rgba(15, 23, 42, 0.05)',
      border: 'rgba(15, 23, 42, 0.09)',
      borderHover: 'rgba(15, 23, 42, 0.18)',
      bevel: 'rgba(255, 255, 255, 0.95)',
      shadow: '0 1px 2px rgba(15,23,42,0.05), 0 6px 18px rgba(15,23,42,0.05)',
      shadowHover: '0 2px 6px rgba(15,23,42,0.07), 0 14px 30px rgba(15,23,42,0.09)',
      secBg: 'rgba(15, 23, 42, 0.06)',
      secText: '#0f172a',
      dangerBg: 'rgba(239, 68, 68, 0.10)',
      dangerText: '#dc2626',
      dangerBorder: 'rgba(220, 38, 38, 0.20)',
      inputBg: '#ffffff',
      inputText: '#0f172a',
      placeholder: '#94a3b8',
      navHover: 'rgba(15, 23, 42, 0.06)',
      rowHover: 'rgba(15, 23, 42, 0.03)',
    },
    monochrome: {
      mode: 'dark',
      bgBase: '#09090b',
      text: '#fafafa',
      muted: '#a1a1aa',
      sidebar: 'rgba(16, 16, 20, 0.84)',
      dock: 'rgba(20, 20, 24, 0.92)',
      card: 'rgba(20, 20, 24, 0.86)',
      cardHover: 'rgba(26, 26, 31, 0.96)',
      code: 'rgba(12, 12, 15, 0.92)',
      border: 'rgba(255, 255, 255, 0.10)',
      borderHover: 'rgba(255, 255, 255, 0.24)',
      bevel: 'rgba(255, 255, 255, 0.12)',
      shadow: '0 1px 2px rgba(0,0,0,0.40), 0 8px 22px rgba(0,0,0,0.28)',
      shadowHover: '0 4px 12px rgba(0,0,0,0.48), 0 16px 34px rgba(0,0,0,0.36)',
      secBg: 'rgba(255, 255, 255, 0.08)',
      secText: '#f4f4f5',
      dangerBg: 'rgba(239, 68, 68, 0.12)',
      dangerText: '#fca5a5',
      dangerBorder: 'rgba(239, 68, 68, 0.25)',
      inputBg: 'rgba(12, 12, 15, 0.86)',
      inputText: '#fafafa',
      placeholder: '#71717a',
      navHover: 'rgba(255, 255, 255, 0.08)',
      rowHover: 'rgba(255, 255, 255, 0.04)',
    },
  };

  function loadFonts() {
    if (!state.fonts || document.getElementById('pui-fonts')) return;
    const link = document.createElement('link');
    link.id = 'pui-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap';
    document.head.appendChild(link);
  }

  function parseRGB(str) {
    if (!str || str === 'transparent' || str === 'rgba(0, 0, 0, 0)') return null;
    const m = str.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?\s*\)/i);
    if (!m) return null;
    const a = m[4] !== undefined ? parseFloat(m[4]) : 1;
    return a < 0.05 ? null : { r: +m[1], g: +m[2], b: +m[3], a };
  }

  const diffColor = (a, b) =>
    !a && !b ? false : !a || !b ? true : Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) > 10 || Math.abs(a.a - b.a) > 0.1;

  const isRed = (c) => c && c.r > 130 && c.r > c.g * 1.35 && c.r > c.b * 1.35;
  const isVivid = (c) => c && Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) > 55;

  function chromeCSS() {
    const acc = getAccent();
    return `
#pui-studio {
  position: fixed; right: 18px; bottom: 18px; z-index: 2147483640;
  font-family: 'Inter', -apple-system, system-ui, sans-serif; font-size: 12px; color: #f3f4f6;
  background: rgba(14, 16, 25, 0.92); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.13); border-radius: 14px; padding: 10px 12px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.46); display: flex; flex-direction: column; gap: 8px;
  max-width: calc(100vw - 36px);
}
#pui-studio[data-collapsed="true"] { padding: 7px 12px; border-radius: 9999px; }
#pui-studio[data-collapsed="true"] .pui-body { display: none; }
#pui-studio .pui-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; font-weight: 600; color: #e5e7eb; cursor: pointer; user-select: none; }
#pui-studio .pui-head-actions { display: flex; align-items: center; gap: 6px; }
#pui-studio .pui-body { display: flex; flex-direction: column; gap: 7px; }
#pui-studio .pui-group { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
#pui-studio .pui-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: #9ca3af; width: 48px; flex-shrink: 0; }
#pui-studio button {
  all: unset; cursor: pointer; padding: 4px 8px; border-radius: 7px;
  background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.10);
  color: #cbd5e1; font-size: 11px; font-weight: 500; transition: background 140ms, color 140ms, border-color 140ms, transform 120ms;
}
#pui-studio button:hover { background: rgba(255, 255, 255, 0.15); color: #fff; }
#pui-studio button[data-active="true"] { background: ${acc.hex}; border-color: ${acc.hex}; color: #fff; }
#pui-studio button.pui-swatch { width: 16px; height: 16px; padding: 0; border-radius: 9999px; border: 2px solid transparent; }
#pui-studio button.pui-swatch[data-active="true"] { border-color: #fff; transform: scale(1.12); }

#pui-cmdk-overlay {
  position: fixed; inset: 0; z-index: 2147483645; background: rgba(5, 7, 14, 0.62);
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
  display: none; align-items: flex-start; justify-content: center; padding-top: 14vh;
  font-family: 'Inter', -apple-system, system-ui, sans-serif;
}
#pui-cmdk-overlay[data-open="true"] { display: flex; }
#pui-cmdk-box {
  width: min(520px, calc(100vw - 32px)); background: rgba(16, 19, 30, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 16px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.60), inset 0 1px 0 rgba(255, 255, 255, 0.12);
  overflow: hidden; color: #f3f4f6;
}
#pui-cmdk-input {
  width: 100%; box-sizing: border-box; padding: 15px 18px; background: transparent;
  border: none; border-bottom: 1px solid rgba(255, 255, 255, 0.09);
  color: #fff; font-size: 14px; font-family: inherit; outline: none;
}
#pui-cmdk-input::placeholder { color: #64748b; }
#pui-cmdk-list { max-height: 320px; overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 2px; }
.pui-cmdk-item {
  display: flex; justify-content: space-between; align-items: center; padding: 9px 12px;
  border-radius: 9px; cursor: pointer; font-size: 13px; color: #e2e8f0; transition: background 110ms, color 110ms;
}
.pui-cmdk-item:hover, .pui-cmdk-item[data-selected="true"] { background: color-mix(in srgb, ${acc.hex} 26%, transparent); color: #fff; }
.pui-cmdk-tag { font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8; background: rgba(255,255,255,0.06); padding: 2px 6px; border-radius: 5px; }
#pui-cmdk-foot { padding: 8px 14px; font-size: 11px; color: #64748b; border-top: 1px solid rgba(255,255,255,0.07); display: flex; justify-content: space-between; }

#pui-toast {
  position: fixed; left: 50%; bottom: 24px; transform: translate(-50%, 16px); opacity: 0; pointer-events: none; z-index: 2147483647;
  font-family: 'Inter', system-ui, sans-serif; font-size: 12px; font-weight: 500; color: #f8fafc;
  background: rgba(15, 18, 28, 0.94); border: 1px solid rgba(255, 255, 255, 0.16); border-radius: 9999px;
  padding: 8px 16px; box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45); transition: opacity 200ms, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
}
#pui-toast[data-show="true"] { opacity: 1; transform: translate(-50%, 0); }

@view-transition { navigation: auto; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: 240ms; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }

#pui-scroll-progress { display: none; }
@supports (animation-timeline: scroll()) {
  @keyframes pui-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  html[data-pui-active="on"] #pui-scroll-progress {
    display: block; position: fixed; top: 0; left: 0; width: 100%; height: 2px;
    background: linear-gradient(90deg, ${acc.hex}, ${acc.light}); transform-origin: 0 50%;
    z-index: 2147483639; pointer-events: none; animation: pui-grow linear both; animation-timeline: scroll(root);
  }
}`;
  }

  function themeCSS() {
    if (state.theme === 'off') return '';
    const t = THEMES[state.theme] || THEMES.linear;
    const acc = getAccent();
    const mono = state.theme === 'monochrome';
    const linkColor = mono ? t.text : t.mode === 'dark' ? acc.light : acc.hex;

    const pageBg =
      t.mode === 'dark'
        ? `radial-gradient(ellipse 75% 45% at 50% -12%, color-mix(in srgb, ${mono ? '#fff' : acc.hex} ${mono ? '7%' : '18%'}, transparent), transparent 65%), ${t.bgBase}`
        : `radial-gradient(ellipse 80% 45% at 50% -10%, color-mix(in srgb, ${acc.hex} 11%, transparent), transparent 60%), ${t.bgBase}`;

    const primaryBg = mono ? 'linear-gradient(180deg, #fff 0%, #e4e4e7 100%)' : `linear-gradient(180deg, ${acc.light} 0%, ${acc.hex} 100%)`;
    const primaryText = mono ? '#09090b' : '#ffffff';
    const primaryShadow = mono
      ? '0 1px 2px rgba(0,0,0,0.4), 0 4px 12px rgba(255,255,255,0.10)'
      : `0 1px 2px rgba(0,0,0,0.28), 0 4px 14px color-mix(in srgb, ${acc.hex} 34%, transparent), inset 0 1px 0 rgba(255,255,255,0.26)`;
    const spot =
      t.mode === 'dark'
        ? `color-mix(in srgb, ${mono ? '#fff' : acc.light} ${mono ? '7%' : '13%'}, transparent)`
        : `color-mix(in srgb, ${acc.hex} 8%, transparent)`;
    const pillBg = mono ? t.secBg : `color-mix(in srgb, ${acc.hex} ${t.mode === 'dark' ? '15%' : '11%'}, transparent)`;
    const pillBorder = mono ? t.border : `color-mix(in srgb, ${acc.hex} 30%, transparent)`;

    return `
:root { --pui-ease: cubic-bezier(0.22, 1, 0.36, 1); --pui-accent: ${acc.hex}; }
html[data-pui-active="on"] { scrollbar-width: thin; scrollbar-color: ${t.borderHover} transparent; color-scheme: ${t.mode}; }
html[data-pui-active="on"], html[data-pui-active="on"] body:not([data-polish="off"]) {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, system-ui, sans-serif !important;
  color: ${t.text} !important; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
}
html[data-pui-active="on"] body:not([data-polish="off"]) { background: ${pageBg} !important; background-attachment: fixed !important; min-height: 100vh; }

html[data-pui-active="on"] [data-pui-role="canvas"]:not([data-polish="off"]),
html[data-pui-active="on"] [data-pui-role="section"]:not([data-polish="off"]) {
  background: transparent !important; background-image: none !important; color: ${t.text} !important;
  transition: padding 260ms var(--pui-ease), margin 260ms var(--pui-ease);
}

html[data-pui-active="on"] body:not([data-polish="off"]) :where(h1, h2, h3, h4, h5, h6):not([data-polish="off"]):not([data-polish="off"] *) {
  text-wrap: balance; color: ${t.text} !important; -webkit-text-fill-color: currentColor;
}
html[data-pui-active="on"] body:not([data-polish="off"]) h1:not([data-polish="off"]):not([data-polish="off"] *) { font-weight: 700 !important; letter-spacing: -0.03em !important; }
html[data-pui-active="on"] body:not([data-polish="off"]) :where(h2, h3, h4):not([data-polish="off"]):not([data-polish="off"] *) { font-weight: 600 !important; letter-spacing: -0.015em !important; }
html[data-pui-active="on"] body:not([data-polish="off"]) :where(p, li, dd, dt):not([data-polish="off"]):not([data-polish="off"] *):not([data-pui-role="badge"]) {
  text-wrap: pretty; color: ${t.muted} !important;
}
html[data-pui-active="on"] body:not([data-polish="off"]) :where(small, label, figcaption):not([data-polish="off"]):not([data-polish="off"] *) {
  color: ${t.muted} !important;
}
html[data-pui-active="on"] body:not([data-polish="off"]) :where(strong, b):not([data-polish="off"]):not([data-polish="off"] *) {
  color: ${t.text} !important;
}
html[data-pui-active="on"] body:not([data-polish="off"]) a:not([data-polish="off"]):not([data-polish="off"] *):not([data-pui-role="button"]):not([data-pui-role="badge"]):not([data-pui-role="sidebar"] a):not([data-pui-role="topbar"] a) {
  color: ${linkColor} !important; text-decoration-color: color-mix(in srgb, ${linkColor} 40%, transparent);
}
html[data-pui-active="on"] [data-pui-role="stat-num"] {
  font-family: 'JetBrains Mono', ui-monospace, monospace !important; font-variant-numeric: tabular-nums;
  font-weight: 600 !important; letter-spacing: -0.03em !important; color: ${t.text} !important;
}

/* Sidebar & topbar base surfaces */
html[data-pui-active="on"] [data-pui-role="sidebar"]:not([data-polish="off"]),
html[data-pui-active="on"] [data-pui-role="topbar"]:not([data-polish="off"]) {
  background: ${t.sidebar} !important; backdrop-filter: blur(18px) saturate(140%); -webkit-backdrop-filter: blur(18px) saturate(140%);
  border: 1px solid ${t.border} !important; box-shadow: inset 0 1px 0 ${t.bevel}, ${t.shadow} !important;
  transition: all 280ms var(--pui-ease);
}
html[data-pui-active="on"] [data-pui-role="sidebar"] :where(a, li):not([data-polish="off"]),
html[data-pui-active="on"] [data-pui-role="topbar"] :where(a, li):not([data-polish="off"]) {
  color: ${t.muted} !important; border-radius: 9px !important; text-decoration: none;
  transition: background 160ms var(--pui-ease), color 160ms var(--pui-ease) !important;
}
html[data-pui-active="on"] [data-pui-role="topbar"] :where(h1, h2, h3, .logo, [class*="logo"], [class*="brand"]) {
  color: ${t.text} !important;
}
@media (hover: hover) and (pointer: fine) {
  html[data-pui-active="on"] [data-pui-role="sidebar"] :where(a, li):not([data-polish="off"]):hover,
  html[data-pui-active="on"] [data-pui-role="topbar"] :where(a, li):not([data-polish="off"]):hover {
    color: ${t.text} !important; background: ${t.navHover} !important;
  }
}

/* Floating layout */
@media (min-width: 769px) {
  html[data-pui-active="on"][data-pui-layout="floating"] [data-pui-role="sidebar"]:not([data-polish="off"]) {
    margin: 16px 0 16px 16px !important; border-radius: 18px !important; height: calc(100vh - 32px) !important; min-height: 0 !important; align-self: flex-start; position: sticky; top: 16px;
  }
  html[data-pui-active="on"][data-pui-layout="floating"] [data-pui-role="topbar"]:not([data-polish="off"]) {
    position: sticky !important; top: 14px !important; z-index: 999 !important;
    width: min(1080px, calc(100vw - 32px)) !important; margin: 14px auto !important;
    border-radius: 9999px !important; padding-inline: 22px !important;
  }
}

/* Bottom dock layout (works for both sidebars and top navbars) */
html[data-pui-active="on"][data-pui-layout="dock"] [data-pui-role="sidebar"]:not([data-polish="off"]),
html[data-pui-active="on"][data-pui-layout="dock"] [data-pui-role="topbar"]:not([data-polish="off"]) {
  position: fixed !important; left: 50% !important; right: auto !important; bottom: 20px !important; top: auto !important;
  transform: translateX(-50%) !important; width: auto !important; min-width: 0 !important;
  max-width: calc(100vw - 24px) !important; height: auto !important; min-height: 0 !important;
  margin: 0 !important; padding: 8px 14px !important; border-radius: 9999px !important; background: ${t.dock} !important;
  box-shadow: inset 0 1px 0 ${t.bevel}, 0 12px 36px rgba(0, 0, 0, ${t.mode === 'dark' ? '0.48' : '0.16'}) !important;
  display: flex !important; flex-direction: row !important; align-items: center !important; justify-content: center !important; gap: 8px !important;
  overflow-x: auto !important; scrollbar-width: none !important; z-index: 999 !important;
}
html[data-pui-active="on"][data-pui-layout="dock"] [data-pui-role="sidebar"]::-webkit-scrollbar,
html[data-pui-active="on"][data-pui-layout="dock"] [data-pui-role="topbar"]::-webkit-scrollbar { display: none; }
html[data-pui-active="on"][data-pui-layout="dock"] :where([data-pui-role="sidebar"], [data-pui-role="topbar"]) :where(h1, h2, h3) {
  font-size: 14px !important; margin: 0 6px 0 4px !important; padding-right: 12px !important;
  border-right: 1px solid ${t.border} !important; white-space: nowrap !important; flex-shrink: 0 !important;
}
html[data-pui-active="on"][data-pui-layout="dock"] :where([data-pui-role="sidebar"], [data-pui-role="topbar"]) :where(ul, nav, div) {
  display: flex !important; flex-direction: row !important; align-items: center !important; gap: 4px !important; margin: 0 !important; padding: 0 !important;
  background: transparent !important; border: none !important; box-shadow: none !important;
}
html[data-pui-active="on"][data-pui-layout="dock"] :where([data-pui-role="sidebar"], [data-pui-role="topbar"]) :where(a, li) {
  padding: 7px 13px !important; margin: 0 !important; border-radius: 9999px !important;
  white-space: nowrap !important; font-size: 13px !important; font-weight: 500 !important; flex-shrink: 0 !important;
}
html[data-pui-active="on"][data-pui-layout="dock"] [data-pui-role="canvas"]:not([data-polish="off"]) {
  margin-inline: auto !important; max-width: 1120px !important; width: 100% !important; padding-bottom: 100px !important;
}
html[data-pui-active="on"][data-pui-layout="dock"] body:not([data-polish="off"]) { padding-bottom: 96px !important; }

/* Cards */
html[data-pui-active="on"] [data-pui-role="card"]:not([data-polish="off"]) {
  box-sizing: border-box; background: ${t.card} !important; background-image: none !important; color: ${t.text} !important;
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  border: 1px solid ${t.border} !important; border-radius: 14px !important;
  box-shadow: inset 0 1px 0 ${t.bevel}, ${t.shadow} !important;
  transition: transform 220ms var(--pui-ease), box-shadow 220ms var(--pui-ease), border-color 220ms var(--pui-ease), background 220ms var(--pui-ease) !important;
}
@media (hover: hover) and (pointer: fine) {
  html[data-pui-active="on"] [data-pui-role="card"]:not([data-polish="off"]):hover {
    background: ${t.cardHover} !important; border-color: ${t.borderHover} !important;
    box-shadow: inset 0 1px 0 ${t.bevel}, ${t.shadowHover} !important;
    ${
      state.motion
        ? `transform: perspective(1100px) translateY(-2px) rotateX(var(--pui-rx, 0deg)) rotateY(var(--pui-ry, 0deg)) !important;
           background-image: radial-gradient(260px circle at var(--pui-mx, 50%) var(--pui-my, 50%), ${spot}, transparent 70%) !important;`
        : `transform: translateY(-1px) !important;`
    }
  }
}

/* Buttons & CTA links */
html[data-pui-active="on"] [data-pui-role="button"]:not([data-polish="off"]) {
  box-sizing: border-box; font-family: 'Inter', -apple-system, sans-serif !important; font-weight: 500 !important;
  letter-spacing: -0.01em; border-radius: 9px !important; cursor: pointer; user-select: none; text-decoration: none !important;
  transition: transform 140ms var(--pui-ease), box-shadow 160ms var(--pui-ease), filter 140ms var(--pui-ease), background 140ms var(--pui-ease) !important;
}
html[data-pui-active="on"] [data-pui-role="button"][data-pui-btn="primary"]:not([data-polish="off"]) { background: ${primaryBg} !important; color: ${primaryText} !important; border: 1px solid rgba(255,255,255,0.16) !important; box-shadow: ${primaryShadow} !important; }
html[data-pui-active="on"] [data-pui-role="button"][data-pui-btn="secondary"]:not([data-polish="off"]) { background: ${t.secBg} !important; color: ${t.secText} !important; border: 1px solid ${t.border} !important; box-shadow: inset 0 1px 0 ${t.bevel} !important; }
html[data-pui-active="on"] [data-pui-role="button"][data-pui-btn="danger"]:not([data-polish="off"]) { background: ${t.dangerBg} !important; color: ${t.dangerText} !important; border: 1px solid ${t.dangerBorder} !important; box-shadow: none !important; }
@media (hover: hover) and (pointer: fine) {
  html[data-pui-active="on"] [data-pui-role="button"]:not([data-polish="off"]):not(:disabled):hover { transform: translateY(-1px) !important; filter: brightness(1.07); }
}
html[data-pui-active="on"] [data-pui-role="button"]:not([data-polish="off"]):not(:disabled):active { transform: scale(0.97) !important; }

/* Inputs */
html[data-pui-active="on"] [data-pui-role="input"]:not([data-polish="off"]) {
  box-sizing: border-box; font-family: 'Inter', -apple-system, sans-serif !important;
  background: ${t.inputBg} !important; color: ${t.inputText} !important; border: 1px solid ${t.border} !important;
  border-radius: 10px !important; box-shadow: inset 0 1px 2px rgba(0,0,0,${t.mode === 'dark' ? '0.28' : '0.05'}) !important;
  transition: border-color 150ms var(--pui-ease), box-shadow 150ms var(--pui-ease) !important;
}
html[data-pui-active="on"] [data-pui-role="input"]::placeholder { color: ${t.placeholder} !important; }
html[data-pui-active="on"] [data-pui-role="input"]:not([data-polish="off"]):focus { outline: none !important; border-color: ${acc.hex} !important; box-shadow: 0 0 0 3px color-mix(in srgb, ${acc.hex} 26%, transparent) !important; }

/* Badges & skill chips */
html[data-pui-active="on"] [data-pui-role="badge"]:not([data-polish="off"]) {
  font-weight: 500 !important; border-radius: 9999px !important; transition: filter 140ms, transform 140ms !important;
}
html[data-pui-active="on"] [data-pui-role="badge"]:not([data-pui-tone]):not([data-polish="off"]) {
  background: ${pillBg} !important; color: ${linkColor} !important; border: 1px solid ${pillBorder} !important;
}
html[data-pui-active="on"] [data-pui-role="badge"][data-pui-tone="progress"] { background: ${t.mode === 'dark' ? 'rgba(59,130,246,0.16)' : 'rgba(59,130,246,0.12)'} !important; color: ${t.mode === 'dark' ? '#93c5fd' : '#1d4ed8'} !important; border: 1px solid rgba(59,130,246,0.30) !important; }
html[data-pui-active="on"] [data-pui-role="badge"][data-pui-tone="pending"] { background: ${t.mode === 'dark' ? 'rgba(245,158,11,0.16)' : 'rgba(245,158,11,0.14)'} !important; color: ${t.mode === 'dark' ? '#fcd34d' : '#b45309'} !important; border: 1px solid rgba(245,158,11,0.32) !important; }
html[data-pui-active="on"] [data-pui-role="badge"][data-pui-tone="done"] { background: ${t.mode === 'dark' ? 'rgba(16,185,129,0.16)' : 'rgba(16,185,129,0.14)'} !important; color: ${t.mode === 'dark' ? '#6ee7b7' : '#047857'} !important; border: 1px solid rgba(16,185,129,0.32) !important; }

/* Tables, code, blockquotes, dialogs */
html[data-pui-active="on"] :where(table):not([data-polish="off"]):not([data-polish="off"] *) { border-collapse: separate; border-spacing: 0; border: 1px solid ${t.border}; border-radius: 12px; overflow: hidden; background: ${t.card}; }
html[data-pui-active="on"] :where(th, td):not([data-polish="off"]) { border-bottom: 1px solid ${t.border}; color: ${t.text}; }
html[data-pui-active="on"] :where(tbody tr):hover { background: ${t.rowHover}; }
html[data-pui-active="on"] :where(pre):not([data-polish="off"]) { font-family: 'JetBrains Mono', ui-monospace, monospace !important; background: ${t.code} !important; color: ${t.text} !important; border: 1px solid ${t.border} !important; border-radius: 12px !important; }
html[data-pui-active="on"] :where(blockquote):not([data-polish="off"]) { border-left: 3px solid ${acc.hex} !important; background: ${t.card}; border-radius: 0 10px 10px 0; }
html[data-pui-active="on"] :where(dialog):not([data-polish="off"]) { background: ${t.cardHover} !important; color: ${t.text} !important; border: 1px solid ${t.borderHover} !important; border-radius: 16px !important; box-shadow: ${t.shadowHover} !important; }

@keyframes pui-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
html[data-pui-active="on"] [data-pui-enter="true"] { animation: pui-in 240ms var(--pui-ease) both; }

@media (prefers-reduced-motion: reduce) {
  [data-pui-role], [data-pui-enter="true"], #pui-scroll-progress { animation: none !important; transition: none !important; transform: none !important; }
}`;
  }

  function applyStyles() {
    const html = document.documentElement;
    html.setAttribute('data-pui-active', state.theme === 'off' ? 'off' : 'on');
    html.setAttribute('data-pui-theme', state.theme);
    html.setAttribute('data-pui-layout', state.layout);

    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      document.head.appendChild(el);
    }
    el.textContent = themeCSS() + '\n' + chromeCSS();
  }

  function transition(fn) {
    if (typeof document.startViewTransition === 'function' && !reducedMotion()) {
      document.startViewTransition(fn);
    } else {
      fn();
    }
  }

  const SKIP = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'NOSCRIPT', 'BR', 'HR', 'SVG', 'PATH', 'CANVAS', 'VIDEO', 'AUDIO', 'IFRAME', 'IMG']);
  const OWN = new Set(['pui-studio', 'pui-cmdk-overlay', 'pui-toast', 'pui-scroll-progress']);
  const boundSound = new WeakSet();
  const boundCards = new WeakSet();

  const ignored = (el) =>
    !el || el.nodeType !== 1 || OWN.has(el.id) || el.closest('#pui-studio, #pui-cmdk-overlay') || el.getAttribute('data-polish') === 'off' || el.closest('[data-polish="off"]');

  const inNav = (el) => Boolean(el.closest('[data-pui-role="sidebar"], [data-pui-role="topbar"]'));

  function badgeTone(txt) {
    const s = (txt || '').trim().toLowerCase();
    if (/complete|done|success|active|paid|approved/.test(s)) return 'done';
    if (/progress|doing|working|running|review/.test(s)) return 'progress';
    if (/pending|todo|wait|hold|draft|warning/.test(s)) return 'pending';
    return null;
  }

  function btnKind(el, style) {
    const txt = (el.textContent || el.value || '').trim().toLowerCase();
    const bg = parseRGB(style.backgroundColor);
    if (/delete|remove|trash|clear|cancel|destroy|reset/.test(txt) || isRed(bg)) return 'danger';
    if (/add|save|create|submit|new|start|login|sign|continue|contact|hire|download|view|explore|get started|send|\+/.test(txt) || isVivid(bg)) return 'primary';
    return 'secondary';
  }

  function bindSound(el, type) {
    if (boundSound.has(el)) return;
    boundSound.add(el);
    el.addEventListener('pointerdown', () => (type === 'pop' ? sfx.pop() : sfx.tick()), { signal });
  }

  function bindCardSheen(card) {
    if (boundCards.has(card)) return;
    boundCards.add(card);
    let raf = null;

    card.addEventListener(
      'pointermove',
      (e) => {
        if (!state.motion || state.theme === 'off' || !finePointer() || reducedMotion()) return;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          if (!r.width || !r.height) return;
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          card.style.setProperty('--pui-mx', x.toFixed(1) + 'px');
          card.style.setProperty('--pui-my', y.toFixed(1) + 'px');
          const k = r.width / Math.max(r.height, 1) > 4 ? 0.35 : 1;
          card.style.setProperty('--pui-rx', ((0.5 - y / r.height) * 4.5 * k).toFixed(2) + 'deg');
          card.style.setProperty('--pui-ry', ((x / r.width - 0.5) * 4.5 * k).toFixed(2) + 'deg');
        });
      },
      { signal }
    );

    card.addEventListener(
      'pointerleave',
      () => {
        if (raf) cancelAnimationFrame(raf);
        card.style.setProperty('--pui-rx', '0deg');
        card.style.setProperty('--pui-ry', '0deg');
      },
      { signal }
    );
  }

  function classify(el, isNew) {
    if (ignored(el) || SKIP.has(el.tagName)) return;

    const tag = el.tagName;
    const text = (el.textContent || '').trim();

    if (el.getAttribute('data-pui-role') === 'badge') {
      const tone = badgeTone(text);
      if (tone) el.setAttribute('data-pui-tone', tone);
      return;
    }
    if (el.hasAttribute('data-pui-role')) return;

    if (tag === 'BUTTON' || (tag === 'INPUT' && ['submit', 'button', 'reset'].includes(el.type)) || el.getAttribute('role') === 'button') {
      if (inNav(el)) return;
      const tone = badgeTone(text);
      const r = el.getBoundingClientRect();
      if (tone && r.height <= 38 && r.width <= 145) {
        el.setAttribute('data-pui-role', 'badge');
        el.setAttribute('data-pui-tone', tone);
        bindSound(el, 'pop');
        return;
      }
      el.setAttribute('data-pui-role', 'button');
      el.setAttribute('data-pui-btn', btnKind(el, getComputedStyle(el)));
      bindSound(el, 'tick');
      return;
    }

    if (tag === 'A') {
      if (inNav(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width < 32 || r.width > 320 || r.height < 26 || r.height > 64 || !text || text.length > 36) return;
      const style = getComputedStyle(el);
      const bg = parseRGB(style.backgroundColor);
      const parentBg = el.parentElement ? parseRGB(getComputedStyle(el.parentElement).backgroundColor) : null;
      const hasBorder = parseFloat(style.borderTopWidth) > 0 && parseRGB(style.borderTopColor) !== null;
      const hasBg = bg !== null && diffColor(bg, parentBg);
      const looksBtn = /\b(btn|button|cta)\b/i.test(String(el.className || ''));
      if (hasBg || hasBorder || looksBtn) {
        el.setAttribute('data-pui-role', 'button');
        el.setAttribute('data-pui-btn', btnKind(el, style));
        bindSound(el, 'tick');
      }
      return;
    }

    if (tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && !['checkbox', 'radio', 'range', 'hidden', 'file', 'color', 'submit', 'button', 'reset'].includes(el.type))) {
      el.setAttribute('data-pui-role', 'input');
      return;
    }

    if (!['DIV', 'MAIN', 'ASIDE', 'NAV', 'HEADER', 'FOOTER', 'ARTICLE', 'SECTION', 'LI', 'SPAN', 'P'].includes(tag)) return;

    const r = el.getBoundingClientRect();
    if (r.width < 18 || r.height < 16) return;

    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return;

    if (el.children.length === 0 && /^\d+([.,]\d+)?%?$/.test(text) && parseFloat(style.fontSize) >= 20) {
      el.setAttribute('data-pui-role', 'stat-num');
      return;
    }
    if (tag === 'P') return;

    if (inNav(el)) return;

    const bg = parseRGB(style.backgroundColor);
    const parentBg = el.parentElement ? parseRGB(getComputedStyle(el.parentElement).backgroundColor) : null;
    const hasBorder = parseFloat(style.borderTopWidth) > 0 && parseRGB(style.borderTopColor) !== null;
    const hasBg = bg !== null && diffColor(bg, parentBg);
    const hasRadius = parseFloat(style.borderTopLeftRadius) >= 4;
    const hasPad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) >= 10 || parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) >= 8;

    // Vertical sidebar (dashboards)
    if (
      tag === 'ASIDE' ||
      (tag === 'NAV' && r.height > innerHeight * 0.6) ||
      (tag === 'DIV' && r.left <= 6 && r.width >= 140 && r.width <= 340 && r.height >= innerHeight * 0.7 && hasBg)
    ) {
      el.setAttribute('data-pui-role', 'sidebar');
      return;
    }

    // Horizontal top navbar (portfolios & landing pages)
    if (
      (tag === 'NAV' || tag === 'HEADER' || (tag === 'DIV' && /\b(nav|navbar|topbar|header)\b/i.test(String(el.className || '')))) &&
      r.top <= 48 &&
      r.height >= 36 &&
      r.height <= 140 &&
      r.width >= innerWidth * 0.4 &&
      el.querySelectorAll('a').length >= 2 &&
      !document.querySelector('[data-pui-role="topbar"]')
    ) {
      el.setAttribute('data-pui-role', 'topbar');
      return;
    }

    // Main canvas & full-width page bands (cleared so theme background shows uniformly)
    if ((tag === 'MAIN' || tag === 'DIV') && r.width >= innerWidth * 0.55 && r.height >= innerHeight * 0.65 && !hasBorder) {
      el.setAttribute('data-pui-role', 'canvas');
      return;
    }
    if (tag === 'SECTION' || tag === 'FOOTER' || (tag === 'HEADER' && r.height > 140)) {
      el.setAttribute('data-pui-role', 'section');
      return;
    }

    const tone = badgeTone(text);
    if ((tag === 'SPAN' || tag === 'DIV' || tag === 'LI') && r.width <= 170 && r.height <= 38 && el.children.length === 0 && text.length > 0 && text.length <= 26 && (tone || (hasBg && hasRadius))) {
      el.setAttribute('data-pui-role', 'badge');
      if (tone) el.setAttribute('data-pui-tone', tone);
      bindSound(el, 'pop');
      return;
    }

    const tooBig = r.width > innerWidth * 0.92 && r.height > innerHeight * 0.55;
    if (tag !== 'SPAN' && !tooBig && r.width >= 110 && r.height >= 40 && hasPad && (hasBorder || hasBg)) {
      const nestedCards = Array.from(el.children).filter((c) => {
        const cs = getComputedStyle(c);
        const cb = parseFloat(cs.borderTopWidth) > 0 && parseRGB(cs.borderTopColor) !== null;
        const cbg = parseRGB(cs.backgroundColor);
        return (cb || (cbg && diffColor(cbg, bg))) && c.getBoundingClientRect().height >= 38;
      });
      if (nestedCards.length >= 2) {
        if (hasBg && r.width >= innerWidth * 0.75) el.setAttribute('data-pui-role', 'section');
        return;
      }

      el.setAttribute('data-pui-role', 'card');
      if (isNew && !reducedMotion()) {
        el.setAttribute('data-pui-enter', 'true');
        el.addEventListener('animationend', () => el.removeAttribute('data-pui-enter'), { once: true });
      }
      bindCardSheen(el);
    }
  }

  function scan(root, isNew) {
    if (!root || root.nodeType !== 1) return;
    classify(root, isNew);
    const nodes = root.querySelectorAll('*');
    for (let i = 0; i < nodes.length; i++) classify(nodes[i], isNew);
  }

  let observer = null;
  const queue = new Set();
  let flushId = null;

  function watchDOM() {
    if (observer || !document.body) return;
    observer = new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'childList') {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === 1 && !OWN.has(n.id)) queue.add(n);
          });
        } else if (m.type === 'characterData' && m.target.parentElement) {
          queue.add(m.target.parentElement);
        }
      }
      if (queue.size && !flushId) {
        flushId = requestAnimationFrame(() => {
          const batch = Array.from(queue);
          queue.clear();
          flushId = null;
          batch.forEach((n) => scan(n, true));
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  let toastTimer = null;
  function toast(msg) {
    let el = document.getElementById('pui-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pui-toast';
      el.setAttribute('data-polish', 'off');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.setAttribute('data-show', 'true');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.setAttribute('data-show', 'false'), 2200);
  }

  const getStats = () => ({
    cards: document.querySelectorAll('[data-pui-role="card"]').length,
    buttons: document.querySelectorAll('[data-pui-role="button"]').length,
    inputs: document.querySelectorAll('[data-pui-role="input"]').length,
    badges: document.querySelectorAll('[data-pui-role="badge"]').length,
    sidebars: document.querySelectorAll('[data-pui-role="sidebar"]').length,
    topbars: document.querySelectorAll('[data-pui-role="topbar"]').length,
  });

  function copyTag() {
    const tag = `<script src="polish.js" data-theme="${state.theme}" data-layout="${state.layout}" data-accent="${state.accent}" data-motion="${state.motion ? 'on' : 'off'}" data-sound="${state.sound ? 'on' : 'off'}" data-panel="off"></script>`;
    sfx.pop();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(tag).then(() => toast('Copied script tag'), () => toast(tag));
    } else {
      window.prompt('Copy script tag:', tag);
    }
  }

  let cmdIdx = 0;
  let cmdList = [];

  function commands() {
    const items = [
      { title: 'Theme: Linear Dark', tag: 'Theme', run: () => PolishUI.setTheme('linear') },
      { title: 'Theme: Apple Light', tag: 'Theme', run: () => PolishUI.setTheme('apple') },
      { title: 'Theme: Monochrome', tag: 'Theme', run: () => PolishUI.setTheme('monochrome') },
      { title: 'Theme: Original', tag: 'Theme', run: () => PolishUI.setTheme('off') },
      { title: 'Layout: Floating', tag: 'Layout', run: () => PolishUI.setLayout('floating') },
      { title: 'Layout: Bottom Dock', tag: 'Layout', run: () => PolishUI.setLayout('dock') },
      { title: 'Layout: Classic', tag: 'Layout', run: () => PolishUI.setLayout('classic') },
      { title: `Card Tilt: ${state.motion ? 'Off' : 'On'}`, tag: 'Motion', run: () => PolishUI.setMotion(!state.motion) },
      { title: `Sounds: ${state.sound ? 'Off' : 'On'}`, tag: 'Audio', run: () => PolishUI.setSound(!state.sound) },
      {
        title: 'Inspect Page Elements',
        tag: 'Debug',
        run: () => {
          const s = getStats();
          toast(`${s.cards} cards · ${s.buttons} buttons · ${s.badges} badges · ${s.sidebars + s.topbars} nav`);
        },
      },
      { title: 'Copy Script Tag', tag: 'Export', run: copyTag },
    ];

    const seen = new Set();
    document.querySelectorAll('[data-pui-role="sidebar"] a, [data-pui-role="sidebar"] li, [data-pui-role="topbar"] a, nav a').forEach((el) => {
      const label = (el.textContent || '').trim();
      if (!label || label.length > 32 || seen.has(label)) return;
      seen.add(label);
      items.unshift({ title: `Go to ${label}`, tag: 'Nav', run: () => el.click() });
    });
    return items;
  }

  function renderCmdk(q) {
    const listEl = document.getElementById('pui-cmdk-list');
    if (!listEl) return;
    const s = (q || '').trim().toLowerCase();
    cmdList = commands().filter((c) => !s || c.title.toLowerCase().includes(s) || c.tag.toLowerCase().includes(s));
    cmdIdx = 0;
    listEl.textContent = '';

    if (!cmdList.length) {
      const empty = document.createElement('div');
      empty.className = 'pui-cmdk-item';
      empty.style.opacity = '0.5';
      empty.textContent = 'No matches';
      listEl.appendChild(empty);
      return;
    }

    cmdList.forEach((item, i) => {
      const row = document.createElement('div');
      row.className = 'pui-cmdk-item';
      row.dataset.selected = String(i === cmdIdx);

      const t = document.createElement('span');
      t.textContent = item.title;
      const g = document.createElement('span');
      g.className = 'pui-cmdk-tag';
      g.textContent = item.tag;

      row.append(t, g);
      row.addEventListener('mouseenter', () => {
        cmdIdx = i;
        syncCmdkFocus();
      });
      row.addEventListener('click', () => {
        closeCmdk();
        item.run();
      });
      listEl.appendChild(row);
    });
  }

  function syncCmdkFocus() {
    document.querySelectorAll('#pui-cmdk-list .pui-cmdk-item').forEach((r, i) => {
      r.dataset.selected = String(i === cmdIdx);
      if (i === cmdIdx) r.scrollIntoView({ block: 'nearest' });
    });
  }

  function openCmdk() {
    const overlay = document.getElementById('pui-cmdk-overlay');
    const input = document.getElementById('pui-cmdk-input');
    if (!overlay || !input) return;
    sfx.pop();
    overlay.setAttribute('data-open', 'true');
    input.value = '';
    renderCmdk('');
    setTimeout(() => input.focus(), 10);
  }

  function closeCmdk() {
    document.getElementById('pui-cmdk-overlay')?.setAttribute('data-open', 'false');
  }

  function mountCmdk() {
    if (document.getElementById('pui-cmdk-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'pui-cmdk-overlay';
    overlay.setAttribute('data-polish', 'off');
    overlay.setAttribute('data-open', 'false');

    const box = document.createElement('div');
    box.id = 'pui-cmdk-box';

    const input = document.createElement('input');
    input.id = 'pui-cmdk-input';
    input.type = 'text';
    input.placeholder = 'Search commands...';
    input.autocomplete = 'off';

    const list = document.createElement('div');
    list.id = 'pui-cmdk-list';

    const foot = document.createElement('div');
    foot.id = 'pui-cmdk-foot';
    const f1 = document.createElement('span');
    f1.textContent = '↑↓ Navigate · ↵ Select';
    const f2 = document.createElement('span');
    f2.textContent = 'ESC Close';
    foot.append(f1, f2);

    box.append(input, list, foot);
    overlay.appendChild(box);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeCmdk(); });

    input.addEventListener('input', () => renderCmdk(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        cmdIdx = Math.min(cmdList.length - 1, cmdIdx + 1);
        syncCmdkFocus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        cmdIdx = Math.max(0, cmdIdx - 1);
        syncCmdkFocus();
      } else if (e.key === 'Enter' && cmdList[cmdIdx]) {
        e.preventDefault();
        const item = cmdList[cmdIdx];
        closeCmdk();
        item.run();
      } else if (e.key === 'Escape') {
        closeCmdk();
      }
    });

    document.body.appendChild(overlay);

    window.addEventListener(
      'keydown',
      (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          overlay.getAttribute('data-open') === 'true' ? closeCmdk() : openCmdk();
        } else if (e.key === 'Escape' && overlay.getAttribute('data-open') === 'true') {
          closeCmdk();
        }
      },
      { signal }
    );
  }

  function syncStudio() {
    const studio = document.getElementById('pui-studio');
    if (!studio) return;
    studio.querySelectorAll('button[data-group="theme"]').forEach((b) => (b.dataset.active = String(b.dataset.key === state.theme)));
    studio.querySelectorAll('button[data-group="layout"]').forEach((b) => (b.dataset.active = String(b.dataset.key === state.layout)));
    studio.querySelectorAll('button[data-group="accent"]').forEach((b) => (b.dataset.active = String(b.dataset.key === state.accent)));
    const sb = studio.querySelector('button[data-action="sound"]');
    if (sb) {
      sb.dataset.active = String(state.sound);
      sb.textContent = state.sound ? 'Sound: On' : 'Sound: Off';
    }
  }

  function mountStudio() {
    if (!state.panel || document.getElementById('pui-studio')) return;
    const studio = document.createElement('div');
    studio.id = 'pui-studio';
    studio.setAttribute('data-polish', 'off');
    studio.setAttribute('data-collapsed', 'false');

    const head = document.createElement('div');
    head.className = 'pui-head';
    const title = document.createElement('span');
    title.textContent = '✦ Polish';

    const acts = document.createElement('div');
    acts.className = 'pui-head-actions';
    const cmdBtn = document.createElement('button');
    cmdBtn.textContent = '⌘K';
    cmdBtn.addEventListener('click', (e) => { e.stopPropagation(); openCmdk(); });

    const icon = document.createElement('span');
    icon.style.opacity = '0.6';
    icon.textContent = '−';
    acts.append(cmdBtn, icon);
    head.append(title, acts);

    head.addEventListener('click', () => {
      const closed = studio.getAttribute('data-collapsed') === 'true';
      studio.setAttribute('data-collapsed', String(!closed));
      icon.textContent = closed ? '−' : '+';
    });

    const body = document.createElement('div');
    body.className = 'pui-body';

    const row = (group, label, entries, active, onClick) => {
      const wrap = document.createElement('div');
      wrap.className = 'pui-group';
      const lbl = document.createElement('span');
      lbl.className = 'pui-label';
      lbl.textContent = label;
      wrap.appendChild(lbl);
      entries.forEach(([key, text]) => {
        const b = document.createElement('button');
        b.textContent = text;
        b.dataset.group = group;
        b.dataset.key = key;
        b.dataset.active = String(active === key);
        b.addEventListener('click', () => onClick(key));
        wrap.appendChild(b);
      });
      return wrap;
    };

    body.append(
      row('theme', 'Theme', [['linear', 'Linear'], ['apple', 'Apple'], ['monochrome', 'Mono'], ['off', 'Original']], state.theme, (k) => PolishUI.setTheme(k)),
      row('layout', 'Layout', [['floating', 'Floating'], ['dock', 'Dock'], ['classic', 'Classic']], state.layout, (k) => PolishUI.setLayout(k))
    );

    const accRow = document.createElement('div');
    accRow.className = 'pui-group';
    const accLbl = document.createElement('span');
    accLbl.className = 'pui-label';
    accLbl.textContent = 'Accent';
    accRow.appendChild(accLbl);
    Object.entries(ACCENTS).forEach(([k, v]) => {
      const b = document.createElement('button');
      b.className = 'pui-swatch';
      b.style.background = v.hex;
      b.title = k;
      b.dataset.group = 'accent';
      b.dataset.key = k;
      b.dataset.active = String(state.accent === k);
      b.addEventListener('click', () => PolishUI.setAccent(k));
      accRow.appendChild(b);
    });
    body.appendChild(accRow);

    const tools = document.createElement('div');
    tools.className = 'pui-group';
    const tLbl = document.createElement('span');
    tLbl.className = 'pui-label';
    tLbl.textContent = 'Tools';
    const sBtn = document.createElement('button');
    sBtn.dataset.action = 'sound';
    sBtn.dataset.active = String(state.sound);
    sBtn.textContent = state.sound ? 'Sound: On' : 'Sound: Off';
    sBtn.addEventListener('click', () => PolishUI.setSound(!state.sound));
    const cBtn = document.createElement('button');
    cBtn.textContent = 'Copy Tag';
    cBtn.addEventListener('click', copyTag);
    tools.append(tLbl, sBtn, cBtn);
    body.appendChild(tools);

    studio.append(head, body);
    document.body.appendChild(studio);
  }

  const PolishUI = {
    version: '1.0.0',
    state,
    getStats,
    setTheme(theme) {
      sfx.swap();
      transition(() => {
        state.theme = theme;
        writeStore();
        applyStyles();
        if (theme !== 'off') scan(document.body, false);
        syncStudio();
      });
    },
    setLayout(layout) {
      sfx.swap();
      transition(() => {
        state.layout = layout;
        writeStore();
        applyStyles();
        syncStudio();
      });
    },
    setAccent(accent) {
      sfx.tick();
      state.accent = accent;
      writeStore();
      applyStyles();
      syncStudio();
    },
    setMotion(on) {
      state.motion = Boolean(on);
      writeStore();
      applyStyles();
      toast(state.motion ? 'Card tilt on' : 'Card tilt off');
    },
    setSound(on) {
      state.sound = Boolean(on);
      writeStore();
      syncStudio();
      if (state.sound) sfx.pop();
      toast(state.sound ? 'Sounds on' : 'Sounds off');
    },
    openCommandPalette: openCmdk,
    copyConfig: copyTag,
    refresh() {
      scan(document.body, false);
      applyStyles();
    },
    destroy() {
      ac.abort();
      observer?.disconnect();
      [STYLE_ID, 'pui-studio', 'pui-cmdk-overlay', 'pui-toast', 'pui-scroll-progress'].forEach((id) => document.getElementById(id)?.remove());
      ['data-pui-active', 'data-pui-theme', 'data-pui-layout'].forEach((a) => document.documentElement.removeAttribute(a));
      document.querySelectorAll('[data-pui-role]').forEach((el) => {
        ['data-pui-role', 'data-pui-btn', 'data-pui-tone', 'data-pui-enter'].forEach((a) => el.removeAttribute(a));
      });
      delete window.__POLISH_UI__;
    },
  };

  window.PolishUI = PolishUI;

  function init() {
    loadFonts();
    scan(document.body, false);
    applyStyles();
    if (!document.getElementById('pui-scroll-progress')) {
      const bar = document.createElement('div');
      bar.id = 'pui-scroll-progress';
      bar.setAttribute('data-polish', 'off');
      document.body.prepend(bar);
    }
    mountCmdk();
    mountStudio();
    watchDOM();
  }

  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init, { once: true }) : init();
})();
