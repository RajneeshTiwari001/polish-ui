# Landing · v6 preview

Default design is Cinematic Reveal. Recognized markup includes .hero with an h1, .features-grid and .pricing-grid. Use .hero with an h1 for a 3D hero, or .summary-cards on a dashboard. Open Studio to change components and copy the final tag with controls hidden.

Copy only `landing.js` beside index.html. Add this before the closing body tag.

```html
<script src="landing.js"></script>
```

Keep your HTML and CSS. Load only one Polish script. Try on a local copy first. Use PolishUI.compare(true) for original and PolishUI.compare(false) to restore. Remove the tag and reload to uninstall.

## Customize

Choose a preset and customize components. Legacy v5 tags still work.

- Cinematic Reveal — data-preset="cinematic-reveal" (space)
- Liquid Motion — data-preset="liquid-motion" (wave)
- Interactive Product — data-preset="interactive-product" (bloom)
- Scroll Story — data-preset="scroll-story" (steps)
- Futuristic Launch — data-preset="futuristic-launch" (knot)
- Premium Minimal — data-preset="premium-minimal" (index)

A preset resets per-component choices. Missing components may be unavailable. Studio history is session-only. Copy the generated tag to keep the design.

- data-navbar supports dock, glass, rail, minimal and island. Small screens use a compact menu.
- data-hero supports split, reverse, poster, terminal and gallery. Dashboard applies this to statistics.
- data-cards supports glass, outline, stack, spotlight and paper.
- data-buttons supports pill, outline, block, lift and glow.
- data-background supports aurora, grid, plain, stars and sunset.
- data-footer supports waves, stripe, center, frame and ink.

Use data-panel="off" for visitors and data-quality="lite" for a canvas fallback. Respect reduced motion. This preview targets static pages, detects structure at startup and may conflict with custom CSS. Verify forms and mobile layouts before publishing. Never apply an untested theme to checkout.

Maintainers can rebuild all folders with `node src/build.mjs` from the repository root. License in src/LICENSE.
