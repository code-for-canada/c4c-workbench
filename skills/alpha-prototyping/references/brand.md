# Default brand

Use only when the partner has no design system or brand of their own. Plain, accessible, government-neutral.

```css
:root {
  /* colour (all text colours pass WCAG AA on --bg) */
  --text: #1a1a1a;
  --text-muted: #555555;
  --bg: #ffffff;
  --surface: #f4f4f4;
  --border: #c8c8c8;
  --primary: #1f4e8c;       /* buttons, links */
  --primary-hover: #163a69;
  --error: #b3261e;
  --success: #1e6b3a;
  --focus: #ffbf47;         /* focus outline */

  /* type */
  --font: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.25rem;
  --text-xl: 1.5rem;
  --text-2xl: 2rem;
  --leading: 1.5;           /* headings 1.2 */
  --measure: 70ch;          /* max line length */

  /* spacing */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 1rem;
  --space-4: 1.5rem;
  --space-5: 2rem;
  --space-6: 3rem;

  /* radius */
  --radius: 4px;
}
```

Two weights (400, 700). One accent colour. Colour signals meaning (action, error, success), not decoration.
