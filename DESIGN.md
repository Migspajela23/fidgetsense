# FidgetSense design

The Figma Make project is the wireframe: it sets the screens, their order and what each one contains. This file sets how they look. Tokens live in `src/theme.ts`.

## Direction: a quiet instrument

FidgetSense should feel like a well-made measuring tool on a desk, not a health dashboard. The user may be stressed or distracted when they look at it, so the screen stays calm and the numbers do the work.

## Colour

- **Paper** background and warm **surface** panels, not white on grey.
- **Ink** for text, **muted** for labels and supporting text.
- **Pine** is the single accent: primary actions, connection state and the selected tab.
- **Notice** amber is for problems only.
- **Relaxed** is blue and **Stressed** is orange, chosen as a colour-blind-safe pair. Always pair them with an icon and text, or a legend in charts.

## Type

- **IBM Plex Sans** for all interface text.
- **IBM Plex Mono** for readings only, so digits keep their width as values update.
- Each weight is its own font family. Use `fonts` from the theme, never `fontWeight`.
- Sentence case throughout. Nothing under 12 px.

## Components

- **Panel** is the only container: hairline border, no shadow. Don't nest panels; separate rows with a line.
- Primary buttons are solid pine, at least 50 tall. List rows are at least 56 tall.
- Every pressable has a pressed state.
- The selected tab gets a filled icon as well as colour.
- **KeysMark** is the app's mark: the device's six keys, with one pressed.

## Avoid

Gradients, shadows, coloured title bands, icon tiles beside labels, uppercase tracked labels, and emoji.
