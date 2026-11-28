---
name: double-border
description: Build or refine UI with two visible borders, including concentric pill buttons, cards, and image frames. Use when choosing the gap, corner radii, border colors, surface fills, or shadows for a double frame.
---

# Double borders

Keep both borders readable as separate lines. Match the requested shape and width, and use the project's surface, border, text, elevation, and focus tokens where available. Treat the measurements in the examples as starting points.

## Choose the structure

| Design | Implementation |
| --- | --- |
| Two borders on a button, link, or single surface | Real outer border and an inset pseudo-element for the decorative inner border. |
| Frame around a separately filled panel or image | Outer wrapper with border and padding, then an inner surface with its own border and background. |
| Edge drawn with a shadow for a particular visual effect | Keep a real boundary for controls. A shadow may disappear in forced colors. |

Use the native button or link as the single interactive element. Keep decorative pseudo-elements out of hit testing with `pointer-events: none`. Use `inline-size: 100%` when the design calls for a full-width control. Its label and icon can stay centered with flexbox.

Read [CSS recipes](references/css-recipes.md) for a full-width pill, a separately filled card, and color and shadow adjustments.

For the Contributions look in this project, use the [Contributions palette](references/css-recipes.md#contributions-palette-for-light-and-dark-mode). Its outer layer uses a shadow ring and its inner layer uses a real border. Keep the two surface fills in the same order in both themes.

## Make the gap follow the corners

- The gap is the clear space between the two strokes. Use the same inset on all sides for concentric corners. Start with one CSS pixel per stroke and adjust the gap to suit the size of the component.
- For fixed circular radii, use `outer radius = inner radius + gap + outer border width`. Both radii are measured at the outside edge of their respective strokes. A `12px` inner radius, `3px` gap, and `1px` outer stroke give a `16px` outer radius.
- An absolutely positioned inner border uses the outer element's padding box. On a positioned button with a `1px` border, `inset: 3px` gives a `3px` clear gap and puts the inner stroke's outer edge `4px` from the button's outer edge.
- For concentric pills, use a large radius token on both boxes. The browser clamps each radius to its box, so the ends track both heights as the content reflows. For asymmetric gaps, treat the two surfaces as separate shapes and judge the corners individually.

## Give each layer one job

Use the outer border to define the component edge and the inner border to add detail or divide two surfaces. Start with the same neutral token for both strokes. If the inner line competes with the label, soften only that line against the surface underneath it. When the gap needs its own fill, use a muted surface token for the outer layer and a regular surface token for the inner layer.

Apply elevation to the outer surface first. Inspect any shadow token that already contains a spread ring. That ring can read as a third line or make the bottom edge look heavier. Use an elevation-only token when both strokes already define the shape. In dark themes, use border and surface colors that separate the layers even when the shadow is hard to see.

Keep the keyboard focus outline distinct from the decorative pair and visible outside it. Check label contrast against the actual fill. Where a border is necessary to identify the control, check its contrast against adjacent colors. Use hover styling only on hover-capable devices and keep the gap and stroke widths stable across states.

## Before you finish

| What you see | What to check |
| --- | --- |
| The gap narrows around the corners | Check the radius formula, the containing box, and the inset on each side. |
| One side looks thicker | Inspect fractional coordinates, zoom, and shadow overlap before changing stroke width. |
| The border looks like three lines | Check for a spread ring in the shadow token. |
| The label crowds the inner border | Increase content padding or allow the control to grow for wrapped text. |
| The keyboard outline blends into the border | Use a separate focus color and positive outline offset. |

Compare straight edges and corners at the target sizes. Check light and dark appearances where supported, and check keyboard focus and forced colors for interactive controls. Report which appearances you inspected and any remaining limits.
