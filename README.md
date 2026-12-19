# polish-ui

A single-file, zero-dependency drop-in script that upgrades plain HTML/CSS/JS sites into a cleaner, modern UI without rewriting your markup or breaking existing JavaScript.

Built for student projects, dashboards, and static sites where you want better typography, surfaces, spacing, and interactions in one line.

## Install

Download `polish.js` into your project folder and add one tag before `</body>`:

```html
<script src="polish.js"></script>
```

Or load it from jsDelivr after pushing to GitHub:

```html
<script src="[https://cdn.jsdelivr.net/gh/RajneeshTiwari001/polish-ui@main/polish.js](https://cdn.jsdelivr.net/gh/RajneeshTiwari001/polish-ui@main/polish.js)"></script>
```

Open your page, pick a theme, layout, and accent in the bottom-right **Polish** panel, then click **Copy Tag** to get a production-ready `<script>` tag with `data-panel="off"`.

## What it does

- **Zero markup changes** — scans existing sidebars, cards, buttons, inputs, status badges, big stat numbers, tables, code blocks, blockquotes, and dialogs automatically.
- **Works with dynamic DOM** — uses `MutationObserver` so newly added items (like tasks or rows rendered by JS) get styled too.
- **Themes & layouts** — switch between `linear` (dark), `apple` (light), `monochrome`, or `off` (original), plus `floating`, `dock` (bottom pill bar), or `classic` sidebar layouts.
- **Command palette** — press `Cmd + K` / `Ctrl + K` to switch themes/layouts or jump to navigation links on the page.
- **Subtle details** — pointer-reactive card tilt, native View Transitions when switching themes, top scroll progress bar, and optional synthesized Web Audio click sounds. Respects `prefers-reduced-motion`.

## Options

Configure defaults directly on the `<script>` tag:

```html
<script
  src="polish.js"
  data-theme="linear"
  data-layout="floating"
  data-accent="indigo"
  data-motion="on"
  data-sound="on"
  data-panel="off"
></script>
```

| Attribute | Default | Values |
| :--- | :--- | :--- |
| `data-theme` | `linear` | `linear`, `apple`, `monochrome`, `off` |
| `data-layout` | `floating` | `floating`, `dock`, `classic` |
| `data-accent` | `indigo` | `indigo`, `blue`, `emerald`, `rose`, `amber`, `violet`, or any `#hex` |
| `data-motion` | `on` | `on`, `off` (card hover tilt and sheen) |
| `data-sound` | `on` | `on`, `off` (subtle Web Audio clicks) |
| `data-panel` | `on` | `on`, `off` (bottom-right floating control panel) |
| `data-fonts` | `on` | `on`, `off` (loads Inter + JetBrains Mono from Google Fonts) |
| `data-persist` | `on` | `on`, `off` (saves choices in `localStorage`) |

## Skipping specific elements

Add `data-polish="off"` to any element or container you want left untouched:

```html
<div data-polish="off">
  <!-- kept as-is -->
</div>
```

## JavaScript API

Everything is exposed on `window.PolishUI`:

```js
PolishUI.setTheme('apple');       // 'linear' | 'apple' | 'monochrome' | 'off'
PolishUI.setLayout('dock');       // 'floating' | 'dock' | 'classic'
PolishUI.setAccent('#14b8a6');    // preset name or hex
PolishUI.setMotion(false);
PolishUI.setSound(false);
PolishUI.openCommandPalette();
PolishUI.getStats();              // { cards, buttons, inputs, badges, sidebars }
PolishUI.refresh();               // rescan DOM manually
PolishUI.destroy();               // remove all styles, listeners, and UI cleanly
```

## Remove

Delete the `<script src="polish.js"></script>` line from your HTML. Nothing in your markup or app logic is permanently altered.

If you want to clear saved preferences too:

```js
localStorage.removeItem('polish_ui_v1');
```

## License

MIT
