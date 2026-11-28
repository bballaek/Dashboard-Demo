# CSS recipes

## Full-width pill button

Use this for a single action such as a download. The inner frame is decorative, so the native button retains one hit area and one focus target. The button can grow if its label wraps.

```html
<button class="double-pill" type="button">Download tokens</button>
```

```css
.double-pill {
  --frame-gap: 3px;

  position: relative;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  inline-size: 100%;
  min-block-size: 3rem;
  padding: 0.625rem 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full, 9999px);
  background-color: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-xs);
  font: inherit;
  font-weight: 500;
  cursor: pointer;
}

.double-pill::before {
  position: absolute;
  inset: var(--frame-gap);
  border: 1px solid var(--color-border);
  border-radius: inherit;
  content: "";
  pointer-events: none;
}

@media (hover: hover) {
  .double-pill:not(:disabled):hover {
    background-color: var(--color-surface-muted);
  }
}

.double-pill:focus-visible {
  outline: 2px solid var(--color-ring);
  outline-offset: 2px;
}

.double-pill:disabled {
  color: var(--color-text-muted);
  cursor: default;
}

@media (forced-colors: active) {
  .double-pill::before {
    display: none;
  }

  .double-pill:focus-visible {
    outline-color: Highlight;
  }
}
```

Map the example variables to the host project's tokens. For a compact pill, remove the full-width declaration. In a CSS Module, apply the module class to the existing button. If its label includes a decorative icon, keep the icon inside the same button and set `aria-hidden="true"` on the icon.

## Card with a separately filled inner surface

Use actual nesting when the gap needs its own fill or the inner surface needs to clip an image. Keep any focusable content outside a clipping wrapper if the wrapper would cut off its focus outline.

```html
<div class="double-frame">
  <div class="double-frame__surface">Card content</div>
</div>
```

```css
.double-frame {
  --frame-gap: 3px;
  --frame-stroke: 1px;
  --inner-radius: var(--radius-lg, 12px);

  padding: var(--frame-gap);
  border: var(--frame-stroke) solid var(--color-border);
  border-radius: calc(
    var(--inner-radius) + var(--frame-gap) + var(--frame-stroke)
  );
  background-color: var(--color-surface-muted);
  box-shadow: var(--shadow-xs);
}

.double-frame__surface {
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--inner-radius);
  background-color: var(--color-surface);
}
```

For an image, replace the inner surface's content padding with a block image that fills the available width. If the image extends into the rounded area, clip it at the inner surface.

## Contributions palette for light and dark mode

Use the homepage Contributions card as the reference when the user asks for these colors. The blue line and numbered markers in browser comment screenshots are annotations. Take the colors from [github-contributions.tsx](../../../../components/github-contributions.tsx) and the current [theme tokens](../../../../app/globals.css).

| Layer | Light | Dark |
| --- | --- | --- |
| Outer fill | `--color-gray-background` · `oklch(0.991 0 0)` | `--color-surface-muted` · `oklch(0.213 0 0)` |
| Outer edge and elevation | `--shadow-custom` · 1px black ring at 6% opacity and two soft shadows | `--shadow-custom` · 1px ring using `--color-border` and two black shadows |
| Inner fill | `--color-surface` · `oklch(1 0 0)` | `--color-surface` · `oklch(0.178 0 0)` |
| Inner border | `--color-border` · `oklch(0.931 0 0)` | `--color-border` · `oklch(0.313 0 0)` |

Use the live tokens in code. The values in the table explain the palette and can change with the theme. The project switches themes with `.dark` on the document, so follow the selected theme even when it differs from the system setting.

```tsx
<div className="rounded-panel bg-gray-background p-(--panel-padding) shadow-custom dark:bg-[var(--color-surface-muted)]">
  <div className="rounded-panel-inner border border-preview-border bg-preview-bg p-4">
    {children}
  </div>
</div>
```

The outer ring is painted outside the box, so it consumes no padding. The card uses a 4px inset and radii of 16px outside and 12px inside. If adapting this palette to a button with a real outer border, use an elevation-only shadow such as `--shadow-xs` so the ring does not become a third line. Paint the outer fill on the button and the inner fill on a separate surface behind the label. Keep one native button and its own focus outline.

## Adjust color and depth

- Try a softer decorative inner stroke with `color-mix(in oklab, var(--color-border) 70%, var(--color-surface))`. Replace the surface token with the fill behind the line when it differs. The percentage is a starting point for visual tuning.
- When the design needs lift and no suitable token exists, start with a shadow such as `0 1px 2px oklch(0 0 0 / 0.06)` on the outer layer. Increase blur or opacity only after comparing it against the page background. Keep the border readable if the shadow is disabled.
- If a brand color is specified, assign it to the requested layer and compare the rendered border in each supported theme. A tinted stroke can be subtle while a separate focus outline remains clearly visible.
