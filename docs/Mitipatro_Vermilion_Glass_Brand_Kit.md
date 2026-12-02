# Mitipatro Brand Kit — Vermilion Glass
**Version:** 1.0  
**Purpose:** Code-ready visual system for Mitipatro, a modern Nepali BS calendar and cultural date platform.

---

## 1. Brand direction

**Brand idea:** Nepali heritage, presented with modern clarity.

**Visual personality**
- Culturally rooted, contemporary, calm, trustworthy, precise.
- Warm and editorial rather than corporate or overly decorative.
- Red is the primary brand family: inspired by Nepali auspicious colours, traditional vermilion, festival tika and ceremonial details.
- Glassmorphism is a supporting surface treatment, not the entire interface.

**Design principle:** *A modern Nepali calendar with the warmth of tradition and the clarity of a precision tool.*

### Non-negotiable rules
1. Do not use green anywhere in the product UI, including buttons, links, active states, icons, charts, badges, or decorative gradients.
2. Do not redesign calendar logic, BS/AD conversion, astronomy, holidays, Rashifal, routing, or data structures as part of a visual refresh.
3. Preserve all existing functionality, labels, date values, accessibility, responsive behaviour, and SEO.
4. Use red as the primary action colour. Use saffron/gold sparingly for cultural emphasis.
5. Use glass only where it improves hierarchy or layering. Keep dense data surfaces readable and mostly opaque.
6. Avoid excessive blur, low-contrast text, glowing borders, heavy gradients, and glass-on-glass nesting.

---

## 2. Colour system

All values are centralized so they can be changed later without hunting through component styles.

### Core palette

| Token | Hex | Usage |
|---|---|---|
| `--mp-red-700` | `#84251F` | Deep red, pressed states, dark accents |
| `--mp-red-600` | `#A52D25` | Primary brand red |
| `--mp-red-500` | `#C23A30` | Main CTA, selected controls |
| `--mp-red-400` | `#D95A4D` | Hover highlights, small accents |
| `--mp-red-100` | `#F8E4E0` | Soft red tint, selected day background |
| `--mp-red-050` | `#FDF2EF` | Very subtle red surface |
| `--mp-saffron-500` | `#D99A32` | Festival and auspicious highlights |
| `--mp-saffron-100` | `#F8EEDB` | Festival background |
| `--mp-ivory-050` | `#FFFCF8` | Main page background |
| `--mp-ivory-100` | `#F8F3ED` | Secondary page/surface background |
| `--mp-paper` | `#FFFFFF` | Cards and high-clarity surfaces |
| `--mp-ink-900` | `#241D1B` | Main text |
| `--mp-ink-700` | `#514541` | Secondary text |
| `--mp-ink-500` | `#82756F` | Muted labels |
| `--mp-line` | `#E9DED7` | Borders and separators |

### Semantic colours

| Token | Value | Usage |
|---|---|---|
| `--mp-success` | `#27627A` | Success/confirmed state (blue-teal, not green) |
| `--mp-warning` | `#A96816` | Warning |
| `--mp-danger` | `#B42318` | Error/destructive |
| `--mp-info` | `#35658A` | Informational state |

Do not use semantic colours as decorative brand colours. Keep them limited to status communication.

### Colour proportions
- 65–75% warm ivory / white surfaces.
- 15–20% ink and neutral text.
- 8–12% red brand colour.
- 2–4% saffron/gold cultural accents.

Red should feel intentional, not overwhelming. Do not make the entire page red.

---

## 3. Glassmorphism system

### Glass principles
- Use glass for floating navigation, compact toolbars, dropdowns, popovers, modal backdrops, date/action overlays, and selected floating controls.
- Keep the calendar grid, date numerals, converter form fields, and long-form reading content on solid or near-solid surfaces.
- Never put small text directly over a detailed image.
- Ensure every glass surface has a fallback solid background for browsers without `backdrop-filter`.

### Glass tokens

| Token | CSS value |
|---|---|
| `--mp-glass-bg` | `rgba(255, 252, 248, 0.76)` |
| `--mp-glass-bg-strong` | `rgba(255, 252, 248, 0.90)` |
| `--mp-glass-bg-soft` | `rgba(255, 255, 255, 0.56)` |
| `--mp-glass-border` | `rgba(255, 255, 255, 0.72)` |
| `--mp-glass-shadow` | `0 12px 36px rgba(75, 38, 28, 0.10)` |
| `--mp-glass-blur` | `16px` |
| `--mp-glass-blur-strong` | `24px` |

### Approved glass recipes
- **Header:** strong glass, 12–16px blur, subtle bottom border.
- **Floating action group:** glass background, 12px blur, thin border.
- **Dropdown/popover:** strong glass or opaque paper; prioritize readability.
- **Modal:** dark translucent scrim behind an opaque/strong-glass panel.
- **Calendar card:** use a solid ivory/white card. Optional glass toolbar only.
- **Converter:** solid card with glass-like top toolbar; form fields remain opaque.

### Do not
- Apply `backdrop-filter` to every card.
- Use blur above 24px.
- Place text over complex photo backgrounds without an opaque text panel.
- Stack multiple translucent layers.
- Reduce text contrast to achieve a “frosted” look.

---

## 4. Typography

Keep typography centralized and consistent.

| Role | Font | Usage |
|---|---|---|
| Display / editorial headings | `Fraunces` | Hero title, major section headings |
| UI / Latin body | `Plus Jakarta Sans` | Navigation, buttons, labels, controls |
| Nepali UI and body | `Noto Sans Devanagari` | Nepali dates, labels, calendar details |
| Technical / numeric utility | `JetBrains Mono` | Optional debug or technical metadata only |

### Typography rules
- Use serif display headings selectively; do not use serif for every label.
- Use Plus Jakarta Sans for interface controls and English body text.
- Use Noto Sans Devanagari for Nepali content. Never fake Nepali typography with a Latin font.
- Use tabular numerals for calendar dates where supported: `font-variant-numeric: tabular-nums`.
- Keep calendar date numerals visually prominent and tithi/event labels secondary.
- Avoid ultra-light font weights. Body text should normally be 400–500; controls 500–600; headings 600–700.

---

## 5. Layout, spacing, and shape

### Layout
- Desktop content max width: `1200–1320px`.
- Desktop page gutters: `32–48px`.
- Tablet gutters: `24px`.
- Mobile gutters: `16px`.
- Main calendar + converter layout: approximately `minmax(0, 1.7fr) minmax(300px, 0.8fr)`.
- Collapse to one column on narrow screens; calendar comes first, converter follows.
- Avoid oversized hero sections that push the calendar below the fold.

### Spacing scale
Use an 8px base rhythm:
`4, 8, 12, 16, 24, 32, 40, 48, 64`.

### Radius tokens
- `--mp-radius-sm: 8px`
- `--mp-radius-md: 12px`
- `--mp-radius-lg: 18px`
- `--mp-radius-xl: 24px`
- `--mp-radius-pill: 999px`

Use 16–24px radii for major cards. Avoid rounding every tiny element excessively.

### Elevation
- Subtle card: `0 2px 10px rgba(50, 30, 22, 0.05)`
- Raised card: `0 8px 24px rgba(50, 30, 22, 0.08)`
- Floating glass: `0 12px 36px rgba(75, 38, 28, 0.10)`

---

## 6. Component styling

### Navigation
- Warm glass header with a thin translucent border.
- Brand mark and wordmark on the left.
- Main navigation centered or balanced between brand and actions.
- Active navigation uses red text plus a small red underline or pill; never green.
- Primary converter action uses solid `--mp-red-600` / `--mp-red-500`.
- On mobile, use a compact menu and preserve clear focus states.

### Buttons
- Primary: red fill, white text, medium radius, clear hover/pressed states.
- Secondary: paper/ivory fill, red or ink text, subtle border.
- Tertiary: transparent, red text; hover gets a soft red tint.
- Focus: visible 2px outline using `--mp-red-400` with offset.
- Do not rely on colour alone to communicate disabled or selected state.

### Calendar card
- Main calendar remains a high-contrast paper surface.
- Header contains month/year, Gregorian range/season metadata, month selector, year selector, previous/next controls, and print action.
- Weekday header uses a lightly tinted neutral surface.
- Date numerals are the strongest element inside each day cell.
- Tithi and event labels are smaller and muted, but remain readable.
- Saturday can use a restrained red text treatment.
- Today gets a clear red outline or red-tinted background plus a small “Today” marker.
- Selected day gets a red-tinted surface and visible border.
- Public holidays and major festivals may use saffron-tinted badges; do not use red for every event type.
- Multi-event days must wrap or collapse into a “+N more” affordance rather than overflow.

### BS ↔ AD converter
- Place in a distinct paper card beside the calendar on desktop.
- Segmented direction switch uses a pale neutral track; active segment is red.
- Inputs are opaque, not translucent, for legibility.
- The converted date result can use a pale red or saffron surface.
- Keep labels visible; do not use placeholder-only labels.

### Rashifal and content cards
- Reuse the same paper surfaces, red active states, warm neutral backgrounds, and restrained glass toolbars.
- Do not introduce a separate green visual identity for Rashifal.
- Long-form content should prioritize reading comfort over decorative effects.

### Icons
- Use one consistent icon library already installed in the project.
- Default icon stroke: 1.75–2px.
- Primary actions may use red; informational icons use ink/muted tones.
- Do not add decorative icons to every calendar label.

---

## 7. Interaction and motion

- Hover transitions: 140–180ms.
- State transitions: 180–240ms.
- Use ease-out for hover and ease-in-out for panel transitions.
- Avoid springy/bouncy motion in calendar navigation.
- Calendar month changes should feel quick and stable; avoid layout shifts.
- Respect `prefers-reduced-motion`.
- Provide clear hover, focus-visible, active, disabled, loading, and error states.

---

## 8. Accessibility and responsive requirements

- Maintain WCAG AA contrast for normal text wherever possible (4.5:1).
- Do not put essential text over imagery.
- All controls must be keyboard accessible and have visible focus.
- Use semantic buttons, labels, headings, and landmarks.
- Do not communicate holiday/today/selected states by colour alone; add labels, outlines, or icons where appropriate.
- Test at 360px, 390px, 768px, 1024px, 1280px, and 1440px widths.
- On mobile, preserve readable date cells; if the seven-column calendar becomes too dense, use an intentional compact layout rather than shrinking text indefinitely.
- Glass surfaces must retain a readable solid fallback.

---

## 9. Centralized CSS tokens

Put these in one global theme file (for example `src/styles/brand-tokens.css` or the project's existing global stylesheet). Do not duplicate raw brand colours throughout components.

```css
:root {
  /* Brand reds */
  --mp-red-700: #84251F;
  --mp-red-600: #A52D25;
  --mp-red-500: #C23A30;
  --mp-red-400: #D95A4D;
  --mp-red-100: #F8E4E0;
  --mp-red-050: #FDF2EF;

  /* Cultural accent */
  --mp-saffron-500: #D99A32;
  --mp-saffron-100: #F8EEDB;

  /* Warm neutrals */
  --mp-ivory-050: #FFFCF8;
  --mp-ivory-100: #F8F3ED;
  --mp-paper: #FFFFFF;
  --mp-ink-900: #241D1B;
  --mp-ink-700: #514541;
  --mp-ink-500: #82756F;
  --mp-line: #E9DED7;

  /* Semantic states: intentionally no green */
  --mp-success: #27627A;
  --mp-warning: #A96816;
  --mp-danger: #B42318;
  --mp-info: #35658A;

  /* Glass */
  --mp-glass-bg: rgba(255, 252, 248, 0.76);
  --mp-glass-bg-strong: rgba(255, 252, 248, 0.90);
  --mp-glass-bg-soft: rgba(255, 255, 255, 0.56);
  --mp-glass-border: rgba(255, 255, 255, 0.72);
  --mp-glass-shadow: 0 12px 36px rgba(75, 38, 28, 0.10);
  --mp-glass-blur: 16px;
  --mp-glass-blur-strong: 24px;

  /* Shape and elevation */
  --mp-radius-sm: 8px;
  --mp-radius-md: 12px;
  --mp-radius-lg: 18px;
  --mp-radius-xl: 24px;
  --mp-radius-pill: 999px;
  --mp-shadow-card: 0 2px 10px rgba(50, 30, 22, 0.05);
  --mp-shadow-raised: 0 8px 24px rgba(50, 30, 22, 0.08);

  /* Typography */
  --mp-font-display: "Fraunces", Georgia, serif;
  --mp-font-ui: "Plus Jakarta Sans", sans-serif;
  --mp-font-nepali: "Noto Sans Devanagari", sans-serif;
  --mp-font-mono: "JetBrains Mono", monospace;

  /* Semantic component tokens */
  --mp-page-bg: var(--mp-ivory-050);
  --mp-surface: var(--mp-paper);
  --mp-surface-muted: var(--mp-ivory-100);
  --mp-text: var(--mp-ink-900);
  --mp-text-muted: var(--mp-ink-500);
  --mp-border: var(--mp-line);
  --mp-primary: var(--mp-red-600);
  --mp-primary-hover: var(--mp-red-700);
  --mp-primary-soft: var(--mp-red-100);
}

html {
  color: var(--mp-text);
  background: var(--mp-page-bg);
  font-family: var(--mp-font-ui);
}

.glass-surface {
  background: var(--mp-glass-bg);
  border: 1px solid var(--mp-glass-border);
  box-shadow: var(--mp-glass-shadow);
  -webkit-backdrop-filter: blur(var(--mp-glass-blur));
  backdrop-filter: blur(var(--mp-glass-blur));
}

@supports not ((backdrop-filter: blur(1px))) {
  .glass-surface {
    background: var(--mp-glass-bg-strong);
  }
}

.glass-surface--strong {
  background: var(--mp-glass-bg-strong);
  -webkit-backdrop-filter: blur(var(--mp-glass-blur-strong));
  backdrop-filter: blur(var(--mp-glass-blur-strong));
}

.button-primary {
  color: #fff;
  background: var(--mp-primary);
  border: 1px solid var(--mp-primary);
  border-radius: var(--mp-radius-md);
  transition: background-color 160ms ease, transform 160ms ease;
}

.button-primary:hover {
  background: var(--mp-primary-hover);
}

.button-primary:focus-visible {
  outline: 2px solid var(--mp-red-400);
  outline-offset: 3px;
}

.calendar-day--today {
  background: var(--mp-red-050);
  box-shadow: inset 0 0 0 1.5px var(--mp-red-500);
}

.calendar-day--selected {
  background: var(--mp-red-100);
  box-shadow: inset 0 0 0 1.5px var(--mp-red-600);
}

.calendar-event--festival {
  color: #7A4B0C;
  background: var(--mp-saffron-100);
  border: 1px solid rgba(217, 154, 50, 0.25);
}
```

If the project already uses Tailwind v4 theme variables, map these tokens into the existing Tailwind theme rather than creating a second styling system. Keep one source of truth.

---

## 10. AI implementation brief (copy/paste)

You are working on **Mitipatro**, an existing production-oriented Nepali BS calendar web application. Implement a visual brand refresh using the “Vermilion Glass” brand kit in this document.

### Goal
Transform the existing UI into a modern, premium Nepali calendar using a warm ivory + vermilion red + restrained saffron palette and selective glassmorphism.

### Mandatory visual rules
- Absolutely no green in the UI. Search for and replace existing green brand styles, including hover, active, focus, icons, badges, gradients, and dark-mode accents.
- Use the exact centralized CSS variables from the brand kit as the single source of truth.
- Use glass selectively for navigation, floating toolbars, popovers, and overlays.
- Keep calendar cells, form inputs, and content-heavy panels opaque or nearly opaque.
- Maintain strong text contrast and visible focus states.
- Keep Fraunces for editorial headings, Plus Jakarta Sans for Latin UI, and Noto Sans Devanagari for Nepali text if these fonts are already loaded.

### Protect existing product behaviour
This is a UI/UX implementation task, not a product rewrite.
- Do not change BS/AD conversion calculations or date mappings.
- Do not change calendar arithmetic, tithi, nakshatra, yoga, karana, astronomy, holidays, festivals, Rashifal logic, or source data.
- Do not change API contracts, database schemas, routes, SEO metadata, SSR behaviour, or environment variables.
- Do not remove features or alter existing content.
- Do not fabricate calendar dates, festivals, or astrological values.
- Do not rename files or duplicate components unnecessarily.
- Reuse existing components and installed icon libraries.

### Implementation workflow
1. Inspect the current project structure, global styles, Tailwind v4 configuration, shared components, and responsive breakpoints.
2. Identify the current colour sources and component styling approach before editing.
3. Add the brand tokens to the existing global theme system. Do not create a parallel design system.
4. Update shared primitives first: page background, typography, buttons, inputs, cards, navigation, borders, focus states, and shadows.
5. Apply the theme to the calendar page, calendar grid, BS–AD converter, holidays, Rashifal, and shared navigation.
6. Add glass only to the approved surfaces described above.
7. Check every screen for accidental green remnants and inconsistent one-off colours.
8. Verify desktop, tablet, and mobile layouts, including overflow and calendar readability.
9. Run the smallest relevant existing checks and a production build if available. Do not rewrite or expand the test suite for this styling task.
10. Report changed files, visual areas updated, checks run, and any remaining issues.

### Acceptance criteria
- The interface has a consistent red/ivory identity with no green UI elements.
- The calendar remains the main visual focus and is easy to scan.
- Today's date, selected date, weekends, holidays, and festivals remain distinguishable without relying on colour alone.
- Glass surfaces look intentional and do not reduce readability.
- Mobile layout remains usable.
- All existing functionality and data remain unchanged.
- Brand colours, glass opacity/blur, typography, radius, and shadows can be changed centrally without editing individual components.

### Agent behaviour
- If a design decision is ambiguous, follow this brand kit and the existing product patterns.
- Do not ask the user to approve routine implementation decisions.
- If a change risks altering date logic, data, routing, or application behaviour, stop before making that change and report the risk.
- Prefer small, reversible UI changes over broad refactors.
