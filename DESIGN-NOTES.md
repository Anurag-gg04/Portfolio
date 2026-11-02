# Design notes — Anurag Tomar portfolio

## Audit of the previous portfolio iteration

1. **Project discovery was too passive.** Accordion-style content made the strongest work depend on an extra click; the rebuild puts all three projects in the primary reading path.
2. **The visual language was too interchangeable.** A conventional dark/gradient developer template did not connect the visual identity to the actual engineering work.
3. **The hero did not explain the work quickly enough.** The new headline names the engineering focus and the supporting copy describes APIs, data and edge cases.
4. **Project cards lacked a consistent case-study spine.** Each project now uses problem, role, process, solution and outcome labels.
5. **The portfolio relied too much on feature lists.** Project descriptions now explain the engineering decision behind the feature instead of only naming technologies.
6. **There was not enough visual evidence of the work.** Custom flow and architecture illustrations provide context; they are clearly labelled as illustrations, not screenshots.
7. **The experience needed stronger accessibility and responsive behaviour.** The rebuild includes keyboard-visible focus, a skip link, mobile navigation state management, semantic landmarks, and reduced-motion handling.
8. **The production surface was incomplete.** The rebuild adds theme handling, page metadata, social preview assets, structured data, sitemap, robots, manifest, favicon variants and a 404 page.

## Creative direction: engineering field notebook

The portfolio is designed like a carefully kept engineering notebook: warm paper, deep ink, muted forest-green surfaces, signal-rust accents, numbered section rails and diagrams that communicate system behaviour. This is a better fit for backend and security-aware work than the usual neon-gradient dashboard aesthetic. The visual metaphor is used consistently but sparingly so the content remains easy to scan.

## Design tokens

### Color

| Token | Light | Dark | Purpose |
|---|---|---|---|
| Page | `#F4F0E7` | `#15211D` | Main canvas |
| Surface | `#FFFDF7` | `#1C2A25` | Cards and panels |
| Ink | `#17211E` | `#F4F0E7` | Primary text |
| Muted | `#57635C` | `#BAC4BC` | Secondary text |
| Accent | `#A9442C` | `#F2A17F` | Links and calls to action |
| Warm accent | `#E6AD4C` | `#D5A34C` | Small highlights |

Selected WCAG contrast ratios (sRGB relative luminance):

- Light ink on paper: **14.51:1**
- Light muted text on paper: **5.52:1**
- White on light accent button: **5.92:1**
- Ink on warm accent: **8.21:1**
- Dark text on dark canvas: **14.57:1**
- Dark muted text on dark canvas: **9.24:1**

These ratios describe the listed token pairs, not every possible text/background combination. Re-check any future color changes.

### Type

- Display and body: **Manrope**, with Avenir Next, Avenir, Segoe UI and sans-serif fallbacks.
- Technical labels: **IBM Plex Mono**, with SFMono-Regular, Consolas and monospace fallbacks.
- Fluid sizing uses `clamp()` from small utility labels through display headings. Google Fonts loads only the weights used and requests `display=swap`; local fallbacks remain available.

### Spacing, shape and motion

- Spacing scale: `.35rem`, `.6rem`, `.9rem`, `1.2rem`, `1.6rem`, `2rem`, `2.7rem`, `3.5rem`, `4.5rem`, `6rem`, `8rem`, `10rem`.
- Radii: `.35rem`, `.7rem`, `1.1rem`, `1.5rem`.
- Shadows: broad, low-opacity card and float shadows; dark mode reduces the appearance of ambient shadows.
- Easing: `cubic-bezier(.2, .75, .25, 1)` for entrances and `cubic-bezier(.76, 0, .24, 1)` for deliberate transitions.
- Motion is short and low-amplitude. Reveal, cursor and magnetic effects are opt-in for capable input devices and respect `prefers-reduced-motion`.

### Layout

- Main shell maximum: `1240px`, with fluid side gutters.
- Project layouts use a two-column grid that collapses through container queries, so they respond to available card width rather than only the viewport.
- Breakpoints cover small phones, tablets, desktop, wide desktop and 4K screens. The document remains usable from 320px upward.

## Information architecture

1. **Hero:** identify Anurag, Java/backend/security-aware focus, location and graduation timeframe; primary action jumps to work, secondary action opens email.
2. **Selected work:** the three projects appear immediately, each with its problem, role, process, solution, outcome and stack.
3. **About:** explain the engineering interests and current learning direction without generic claims.
4. **Toolkit:** group languages, backend/data, security and development tools by how they are used.
5. **Process:** show a practical approach to understanding requirements, modelling states, validating edge cases and documenting trade-offs.
6. **Education:** provide the degree and expected graduation date.
7. **Contact:** one clear email action and GitHub profile. No testimonial section is included because no verified testimonials were supplied.

## Dependencies and trade-offs

- No React, Vue, Bootstrap, Tailwind, GSAP, jQuery, icon package or build tool.
- Google Fonts is the only external presentation dependency. If fully offline delivery is required, self-host appropriately licensed WOFF2 subsets and update the font CSS.
- The contact area uses email and clipboard actions rather than a non-functional form that would imply a backend exists.
- The site does not bundle the uploaded CV because it contains an internship entry that the owner asked not to publish on the portfolio.
- Browser/Lighthouse scores must be measured after deployment. Static validation is not a substitute for real-device and assistive-technology testing.
