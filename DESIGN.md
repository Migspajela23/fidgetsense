# FidgetSense design

The Figma Make project is the wireframe: it sets the screens, their order and what each one contains. This file sets how they look. Tokens live in `src/theme.ts`.

## Direction: a quiet instrument

FidgetSense should feel like a well-made measuring tool on a desk, not a health dashboard. The user may be stressed or distracted when they look at it, so the screen stays calm and the numbers do the work.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `paper` | `#F5F3EC` | Screen background |
| `surface` | `#FFFDF8` | Panels, tab bar, dialogs |
| `ink` | `#1C2321` | Main text |
| `muted` | `#5B6662` | Labels and supporting text |
| `line` | `#DEDACE` | Hairline borders and dividers |
| `pine` | `#1F5C4D` | The single accent: primary buttons, connection status, selected tab |
| `pinePressed` | `#174638` | Pressed primary buttons |
| `onPine` | `#FFFDF8` | Text on pine |
| `noticeText` / `noticeTint` | `#7A4E00` / `#F6E9CC` | Problems, and a "Sample data" tag if sample data is ever shown again |
| `relaxed` | `#2B6CA3` | Relaxed label icon and chart marks |
| `stressed` | `#C8601A` | Stressed label icon and chart marks |
| `stressedTint` | `#F4DECD` | Stressed zone on the baseline gauge |
| `calibrating` | `#B9B5A8` | Calibrating chart marks |
| `scrim` | ink at 60% | Behind the launch notice |

- `relaxed` and `stressed` passed a colour-blind separation check as a pair. Change them together and re-check.
- Stress colours always come with an icon and text, or a chart legend.

## Type

- **IBM Plex Sans** for all interface text: `regular`, `medium`, `semibold`.
- **IBM Plex Mono** (`numeric`) for readings only, so digits keep their width as values update.
- Each weight is its own font family. Use `fonts` from the theme, never `fontWeight`.
- Sentence case throughout. Nothing under 12 px.

| Role | Font | Size |
| --- | --- | --- |
| Screen title | semibold | 24 |
| Dialog title | semibold | 22 |
| App name | semibold | 18 |
| Hero reading | numeric | 72 |
| Reading | numeric | 34 |
| Row value | numeric | 16 |
| Body | regular | 15–16 |
| Label | medium | 14–15 |
| Caption, axis, tab | regular or medium | 12–13 |

## Layout

- Screen padding 20, gaps 12 between panels, 16 inside panels.
- Panel radius 14, control radius 10.
- Readings sit side by side in pairs.

## Components

- **Panel** is the only container: hairline border, no shadow. Don't nest panels; separate rows with a line.
- **Reading:** label, large mono value, unit underneath. Screen readers hear one label, e.g. "Frequency: 72 clicks/min".
- **Buttons:** primary buttons are solid pine, at least 50 tall. Secondary buttons, such as End session, are surface with a line border and ink text, so they don't compete with the readings. List rows are at least 56, fact rows at least 48.
- **Pressed states:** every pressable has one.
- **Tabs:** Live, Log, Export. The selected tab gets a filled icon as well as colour.
- **StressLabelTag:** icon plus text: leaf for Relaxed, flash for Stressed, contrast for Mixed, hourglass for Calibration only. Large size (26) on Live, small (14) in lists.
- **BaselineGauge:** a horizontal track from 0× to 3× the baseline, the Stressed zone from 1.5× tinted `stressedTint`, an ink marker for the current ratio, and ticks at 0×, 1× baseline, 1.5× and 3×. No marker while calibrating.
- **Provisional tag:** an info icon and "Provisional — not a trained model" in muted 13 px, always under the gauge.
- **Report charts:** a Mixed mark (a Relaxed–Stressed tie) is drawn half orange, half blue, so it needs no fourth colour; it appears in the legend only when present. A grey for Mixed failed the colour check against the Relaxed blue.
- **Charts:** one screen-reader summary per chart. Report charts use plain views, 2 px gaps between marks, 4 px rounded bar tops and a legend.
- **Live graph:** a 2 px pine line over the last 3 minutes, a ringed dot on the newest reading, dashed reference lines for the baseline (muted) and the Stressed threshold (orange) with direct labels, the top value and "… ago / now" on the axes. One series, so no legend. Total clicks sits in its heading.
- **KeysMark:** the app's mark, the device's six keys with one pressed.

## Avoid

Gradients, shadows, coloured title bands, icon tiles beside labels, uppercase tracked labels, and emoji.
