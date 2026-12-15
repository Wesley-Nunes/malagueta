# malagueta Design System

Version 0.1.0. Approved visual contract for the first interface release.

This document defines the art direction, tokens, components, layouts, and content rules used by every 0.1.0 screen. Penpot is the executable source of truth for tokens, components, variants, and layouts; this document is the implementation contract that explains how and why they are used.

## Overview

malagueta is a meal orchestration platform that transforms individual recipes into optimized, executable cooking plans. The identity connects the name's association with a spicy pepper to flavor, intensity, and culinary character, while the product experience communicates coordination and precision.

The visual system has three complementary ideas:

- **Ingredients:** natural, sensory, fresh, culturally rich, and approachable.
- **Actions:** coordinated, deliberate, precise, and rewarding.
- **Identity:** expressive but organized, contemporary, sophisticated, and minimal.

The interface must not look like a generic recipe catalogue or a sterile productivity dashboard. It brings warmth and culinary character to a structured tool. The content and interface stay easy to scan while users are planning, preparing, and executing a meal.

**Key characteristics:**

- Warm cream backgrounds rather than stark white.
- Deep Mocha as the primary text color.
- Burnt Tangerine as the single attention accent.
- Sea Green as a decorative and positive accent only.
- Solway reserved for the brand wordmark.
- Montserrat Light, uppercase, for headings.
- Inter for interface and instructional content.
- A calm, editorial meal page and a denser, functional plan page.
- Clear hierarchy and spacing that survive a cook's glance from across the kitchen.

## Moodboard and rationale

The complete imagery and rationale live in [`moodboard.md`](moodboard.md). Its three rows map directly to the product:

- **Ingredients — the raw elements.** Sensory, culturally rich, fresh, and approachable. This row drives the warm cream field, generous food photography, and editorial recipe presentation.
- **Actions — coordination and precision.** Craftsmanship and timing. This row drives the functional plan page: absolute clock times, one timeline row per step, a now line, and explicit action state.
- **Identity — the visual expression.** Diversity and organization, sophisticated but minimal. This row drives the restrained type palette, the pepper-derived accent, and the absence of decorative icons.

The moodboard defines the palette and font families. The numeric scale, spacing, radii, component dimensions, and breakpoints in this document are the approved implementation values derived from those foundations.

## Art direction

Two page personalities share one system:

- **Meal page — editorial.** The meal reads like a recipe feature: a strong meal title, real food photography, recipe sections with a clear index, and prose that can breathe. The single primary action is generating the plan.
- **Plan page — functional.** The plan reads like an operations board: compact status, an absolute timeline of step rows, an always-visible now panel, and steps that expand only when they matter.

The contrast between the two pages is intentional. They must still feel like the same product: same cream field, same mocha type, same tangerine attention signal, same 4px rhythm.

### Accent rules

- **Burnt Tangerine** is the only attention accent. It marks the primary action, the now line, the active step, active timeline bars, and urgent state.
- **Sea Green** is decorative and positive only: the completion dot and similarly supportive marks. It never carries a primary action or a warning.
- There is no secondary or tertiary UI color. State is communicated with text, weight, tonal steps, and the two approved accents.
- No amber, no red/green traffic-light pairs, no gradients, no glass, no glow.

## Color

The palette comes from the moodboard. Semantic aliases map interface roles to those colors; they do not add brand hues.

### Palette

| Name | Token | Value | Role |
| --- | --- | --- | --- |
| Vanilla Cream | `color.cream.vanilla` | `#F6ECD1` | Warm base, notice and image fields |
| Ivory Mist | `color.cream.ivory` | `#FCF5E1` | Application canvas |
| Floral White | `color.cream.floral` | `#FDFAF3` | Cards, inputs, sticky surfaces |
| Deep Mocha 900 | `color.mocha.900` | `#362B24` | Primary text |
| Deep Mocha 700 | `color.mocha.700` | `#71685D` | Secondary text |
| Deep Mocha 600 | `color.mocha.600` | `#857C70` | Strong borders, quiet labels |
| Deep Mocha 200 | `color.mocha.200` | `#D4CDBB` | Subtle borders, upcoming bars |
| Deep Mocha 100 | `color.mocha.100` | `#E8E1CE` | Disabled and hover fields |
| Burnt Tangerine 700 | `color.tangerine.700` | `#B8422A` | Primary action, urgent text |
| Burnt Tangerine 500 | `color.tangerine.500` | `#D64B30` | Now line, active bar, focus |
| Sea Green 500 | `color.green.500` | `#569456` | Positive decorative dot |

Backgrounds use three tonal steps only: canvas (`Ivory Mist`), surface (`Floral White`), and subtle/inset (`Vanilla Cream`, `#F2EBD8`). Text uses two levels: primary (`#362B24`) and secondary (`#71685D`). Secondary text is a solid tonal token, not opacity applied to primary text.

### Contrast

Measured WCAG 2.1 ratios for the pairs used in the designs:

| Pair | Ratio | Use |
| --- | --- | --- |
| Deep Mocha 900 on Floral White | 13.18:1 | Body and headings |
| Deep Mocha 900 on Ivory Mist | 12.62:1 | Body and headings |
| Deep Mocha 700 on Floral White | 5.25:1 | Secondary text |
| Deep Mocha 700 on Ivory Mist | 5.02:1 | Secondary text |
| Floral White on Tangerine 700 | 5.23:1 | Primary button label |
| Floral White on Tangerine 500 | 4.10:1 | Large text and UI marks only |
| Floral White on Green 700 | 5.46:1 | Positive text if ever needed |
| Tangerine 700 on Ivory Mist | 5.01:1 | Urgent label and action text |
| Green 500 on Floral White | 3.49:1 | Decorative dot only, never text |
| Mocha 600 on Floral White | 3.94:1 | Borders and non-text UI |

Tangerine 500 is never used for small body text. Disabled text (`#ADA495` on `#E8E1CE`, 1.89:1) is exempt because disabled controls are not operable, but disabled controls always pair a text cue with the tonal change.

### State color rules

- **Primary/active:** Tangerine 700 text or background; Tangerine 500 for the now line, active step border, and active timeline bar.
- **Overdue/urgent:** Tangerine 700; the word "Overdue" or "Behind schedule" always accompanies the color.
- **Complete/positive:** Mocha 600 for completed bars and completed step text; Sea Green only for the completion dot.
- **Upcoming/neutral:** Mocha 200 bars, Mocha 700 text.
- **Disabled:** Mocha 100 field, Mocha 600 label; never rely on color alone.

## Typography

### Families and roles

| Family | Weight | Role |
| --- | --- | --- |
| Solway | 400 | `malagueta` wordmark only |
| Montserrat | 300 (Light), uppercase | Display, H1, H2, H3, meal and recipe titles |
| Inter | 400 | Body, instructions, ingredient names, meta |
| Inter | 500 | Labels, eyebrows, action titles, times, emphasis |

No other families or weights. Headings stay Light and uppercase; hierarchy comes from size, tracking, and layout, never from heavier weights.

### Type scale

| Token | Family | Size / line height | Weight | Tracking | Case | Use |
| --- | --- | --- | --- | --- | --- | --- |
| `type.wordmark` | Solway | 24 / 1.17 | 400 | 0 | lowercase | Topbar wordmark |
| `type.display.lg` | Montserrat | 48 / 1.08 | 300 | 0.8 | uppercase | Desktop meal title |
| `type.display.sm` | Montserrat | 40 / 1.1 | 300 | 0.8 | uppercase | Tablet meal title |
| `type.h1` | Montserrat | 33 / 1.21 | 300 | 0.7 | uppercase | Mobile meal title |
| `type.h2` | Montserrat | 28 / 1.21 | 300 | 0.6 | uppercase | Recipe title |
| `type.h3` | Montserrat | 23 / 1.22 | 300 | 0.5 | uppercase | Section title, if needed |
| `type.eyebrow` | Inter | 11 / 1.27 | 500 | 0.7 | uppercase | Eyebrows, recipe index, column labels |
| `type.body.lg` | Inter | 19 / 1.47 | 400 | 0 | none | Recipe description, long prose |
| `type.body.md` | Inter | 16 / 1.5 | 400 | 0 | none | Default body and ingredient names |
| `type.body.sm` | Inter | 13 / 1.38 | 400 | 0 | none | Meta, helper text, ingredient amounts |
| `type.label.md` | Inter | 16 / 1.25 | 500 | 0 | none | Field labels, action titles |
| `type.label.sm` | Inter | 13 / 1.23 | 500 | 0 | none | Step titles, compact labels |
| `type.timer` | Inter | 28 / 1.14 | 500 | 0 | none | Now-panel timer |
| `type.time` | Inter | 16 / 1.25 | 500 | 0 | none | Clock times, timeline ticks |

### Type rules

- Uppercase is a property of the type token, not a per-screen choice. Do not uppercase body copy.
- Clock times use tabular alignment where the implementation supports it; do not letter-space them.
- Numeric counts, units, times, resource names, and status labels are always real content. Lorem ipsum appears only in prose paragraphs.
- On mobile, the meal title uses `type.h1`; tablet uses `type.display.sm`; desktop uses `type.display.lg`. Recipe titles use `type.h2` at every breakpoint.
- Line length: prose is capped at 620px (`size.measure.width`); the plan page is not prose-led and uses the full column.

## Layout

### Grid and spacing

Spacing is on a 4px grid. The primitives are `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`.

| Semantic token | Value | Use |
| --- | --- | --- |
| `inset.xs` | 4 | Tight internal gaps |
| `inset.sm` | 8 | Icon-free row gaps, action rows |
| `inset.md` | 12 | Card internal gaps, field padding |
| `inset.lg` | 16 | Default card padding, page padding on mobile |
| `inset.xl` | 24 | Section padding |
| `stack.sm` | 8 | Label to control |
| `stack.md` | 12 | Related text blocks |
| `stack.lg` | 16 | Header to content |
| `stack.xl` | 24 | Between major blocks |
| `stack.2xl` | 32 | Between recipe sections |
| `section.md` | 32 | Default section separation |
| `section.lg` | 48 | Large page sections |
| `page.mobile` | 16 | Mobile page gutter |
| `page.tablet` | 24 | Tablet page gutter |
| `page.desktop` | 32 | Desktop page gutter (content also centers) |

### Breakpoints

| Breakpoint | Frame width | Page gutter | Content behavior |
| --- | --- | --- | --- |
| Mobile | 390 | 16 | Single column, sticky now panel and sticky generate bar |
| Tablet | 768 | 24 | Two columns on the plan; split recipe layout; no sticky generate bar |
| Desktop | 1440 | 80 outer / 32 internal | Max content width 1280, centered; 872px plan column + 360px rail |

Mobile is the primary design. Larger breakpoints reflow content rather than scaling it.

### Shape and elevation

| Element | Radius | Border | Shadow |
| --- | --- | --- | --- |
| Buttons, fields, checkboxes, timeline bars | 4 (`radius.control`) | 1px where outlined | none |
| Cards, recipe sections, timeline, steps, notices | 8 (`radius.card`) | 1px `color.border.subtle` | none |
| Status and pills | 999 (`radius.pill`) | none | none |
| Sticky now panel | 8 | 1px `color.border.subtle` | one soft shadow, `elevation.now-panel` (0 8 24, 10% mocha) |

Only the sticky now panel has a shadow. Do not add shadows to cards, images, or buttons.

## Components

The `_components` Penpot page is the central library. It is organized into Atoms, Molecules, and Organisms sections. Every component and every defined state lives there, including states that 0.1.0 does not render. Page frames consume instances; they do not contain detached copies of library components.

### Inventory

| Component | Variant axes | Values | Reference size | Responsibility |
| --- | --- | --- | --- | --- |
| `Wordmark` | — | — | 120×28 | Solway `malagueta` link to the meal page |
| `Topbar` | Context | Meal, Plan | 390×64 | Wordmark plus real page context |
| `Button` | Hierarchy, State | Primary/Secondary/Quiet × Default/Hover/Pressed/Focus/Disabled | 131×48 | Every action |
| `ServeTimeField` | State | Default, Filled, Focus, Error, Disabled | 320×98 | Label, time value, helper/error |
| `Checkbox` | State, Interaction | Unchecked/Checked × Default/Hover/Focus/Disabled | 24×24 | Action completion |
| `ImagePlaceholder` | State | Empty, Image, Loading, Failed | 320×240 | Fixed image slot that accepts a real photo |
| `PlanStatus` | State | BeforeStart, InProgress, BehindSchedule, Complete | 113×28 | Text status with dot |
| `NextAction` | — | — | 320×20 | One upcoming action row |
| `NowAction` | State | Active, Ready, Overdue, CheckDoneness | 320×112–124 | Current action block |
| `TimelineBar` | State | Upcoming, Active, Complete, Overdue | 120×28 | One scheduled action bar; estimated bars show a `~` mark |
| `ActionRow` | State | Unchecked, Active, Ready, Overdue, CheckDoneness, Checked | 360×40–80 | One action inside a step, with an optional criterion line |
| `StepRow` | State | Collapsed, Expanded, ActiveCollapsed, ActiveExpanded, Complete, Partial | 400×78 | Step header and disclosure |
| `IngredientList` | Columns | One, Two | 360×109 | Ingredient quantity/name pairs, fixed amount column |
| `MeasurementTag` | System | Metric, Imperial | 56–66×24 | Recipe measurement-system tag; width follows the label |
| `NowLine` | — | — | 2×160 | Vertical clock marker |
| `ErrorState` | Kind | MissingRecipe, InvalidRecipe | 360×134 | Recipe or field-level error block |
| `StepOutline` | Density | Compact, Default | 360×62 | Read-only step summary; 64px number column |
| `NowPanel` | Mode, State | Compact/Full × Waiting/Active/CheckDoneness/Multiple/Complete | 390 wide, 72–98 high compact; 280/360 full, height content-driven | Current/next/complete panel |
| `InfeasibleNotice` | — | — | 390×211 | Conflict notice with recovery actions |
| `RecipeSection` | Layout, Image | Stacked/Split/Wide × Present/Absent | 358×767 | Repeatable recipe block |

`NowPanel` has no separate `Overdue` variant: the overdue presentation reuses `State=Active` with overdue eyebrow, timer, meta, and instruction copy; its geometry is unchanged.

`RecipeSection` variants:

- **Stacked** — mobile; image above, then recipe index, title, prose, meta, ingredients, outline.
- **Split** — tablet; image left, content right; 280×210 image slot.
- **Wide** — desktop; image left, content right; 420×315 image slot.
- **Image=Absent** removes the image slot and reflows content; it does not leave a gap.
- The recipe meta row carries `MeasurementTag` at its end; the tag is recipe data and never appears on the plan page.
- `ActionRow` has a `detail` slot below its head. The slot is hidden by default (fixed actions) and shown for estimated actions, where it holds the criterion sentence. It is content-driven, not a variant axis: an estimated row keeps the same checkbox, name, and meta geometry and is taller only because the criterion line is present.
- `TimelineBar` has a `mark` text child (`~`). It is hidden by default and shown per instance for estimated bars; it is not a variant axis and does not affect the bar's geometry.

### Composition rules

- Instantiate library components. Do not rebuild buttons, fields, checkboxes, or status pills as raw shapes.
- Repeated recipes are the same `RecipeSection` instance with overridden content. A meal is a collection, not a fixed two-recipe layout.
- The plan timeline is page composition: a sticky step-label column plus a track, with `TimelineBar` and `NowLine` instances. `TimelineLane` is retired and removed from `_components`; it was never instantiated on the Plan page, and a row component cannot own per-action bars. Step lists use `StepRow` and `ActionRow`.
- Variants are native Penpot variants. Standalone components (`Wordmark`, `NextAction`, `NowLine`, `InfeasibleNotice`) exist only where a variant axis would be artificial.
- Component states must remain in `_components` even when a page does not render them (for example `Button` Pressed and `Focus`, `ImagePlaceholder` Loading and Failed).

## Page patterns

### Meal page

See [`pages/meal.md`](pages/meal.md).

- Editorial header, serve-time field, and a repeatable recipe collection.
- Each recipe meta ends with a `MeasurementTag` (`Metric`/`Imperial`); it is the only place the tag appears.
- Ingredient rows use a fixed 64px amount column, natural count units, an empty amount for `to-taste`, and an inline `(optional)` marker. The step outline reuses the same 64px numeric column, so step titles start at the same x as ingredient names.
- Mobile: sticky bottom action bar; the generate action appears only there. Tablet and desktop: generate action in the header.
- The image placeholder is a plain labeled block with corner marks. A real photo drops into the identical slot dimensions; no illustration, no overlay text beyond the label.
- Image slot dimensions: mobile 358×260, tablet Split 280×210, desktop Wide 420×315.

### Plan page

See [`pages/plan.md`](pages/plan.md).

- Glance-first: the now panel answers "what do I do now", the timeline answers "which step runs when", and the steps answer "what comes next".
- Mobile: compact sticky now panel, horizontally scrollable timeline, steps below.
- The timeline is one row per step, ordered by the step's first action start; the row label is the step name and the visible timeline carries no resource words. Detail copy uses `Hands-on`, `Oven`, `Burner`, `Bowl`, ` + ` for multiples, and `Waiting` for no resource.
- Estimated actions show `About`, a criterion line, and a `~` mark on their timeline bar; past their planned end they become Check doneness rather than overdue.
- Tablet and desktop: two-column workspace with a sticky right rail for the full now panel, reset, and plan details.
- Five states: before start, in progress (including check doneness), behind schedule, complete, infeasible.

## Content rules

- Lorem ipsum is allowed only in prose: recipe descriptions, step descriptions, and descriptive panel copy.
- Interface labels, counts, units, clock times, resource names, and state labels are real. Never replace a number or a unit with lorem ipsum.
- Use the glossary vocabulary: meal, recipe, component, step, action, resource, serve time, plan, execution. Avoid "menu", "task", "schedule", and "session" in interface copy.
- Times are 24-hour `HH:MM` clock values. Durations use `X min`, `X h`, or `X h Y min`. Estimated durations read `About X min`; estimated actions also carry their criterion sentence in the step and panel.
- Units follow the recipe's measurement system, shown as a `MeasurementTag`: metric `mg`, `g`, `kg`, `ml`, `l`; imperial `oz`, `lb`, `fl oz`, `cup`, `tbsp`, `tsp`. Counts are shared across systems: `piece`, `clove`, `slice`, `sprig`, `bunch`, `handful`, `pinch`, `to-taste`. Count labels are pluralised (`1 clove` / `2 cloves`); abbreviations are never pluralised.
- Counts are written as numerals with a space and a real noun: `3 recipes`, `4 servings`, `5 steps`, `3 components`. The meal header line is the one verb form: `Serves 4 · 3 recipes` (and `Serves 4` in the topbar); count lists such as the sticky summary use the noun form.
- State labels are sentences or title case as designed: `In progress`, `Behind schedule`, `Complete`, `Starts 18:37`, `Overdue by 2 min`.
- No icons. Resource and status indicators are text-only; the only non-text marks are the 6px status dot, the 2px now line, image-slot corner marks, and the `~` on an estimated timeline bar.
- No dark mode. No theme switcher. No decorative illustration.

## Accessibility

- Body and interface text meets WCAG AA at 4.5:1; headings and large text meet at least 3:1. Measured pairs are listed above.
- Interactive targets are at least 44×44 on touch breakpoints; the 48px control height is the default.
- Focus is a 2px Tangerine 500 ring or border (`color.border.focus`), visible on cream and floral surfaces, and never removed without an equivalent.
- State never relies on color alone: labels, text weight, and position carry the same information.
- The now line, active bar, and active step border are non-text indicators; their contrast against the adjacent surface is at least 3:1. The `~` on an estimated bar is a decorative mark, redundant with the `About` label and the criterion; it is never the only cue. Its pairs are `mark-muted` `#71685D` on Upcoming `#D4CDBB` (3.45:1) and `mark` `#FDFAF3` on Active, Complete, and Overdue (4.1:1, 3.94:1, 5.23:1).
- The mobile sticky generate bar and now panel must not cover the focused element; content scrolls with sufficient bottom inset (88px for the meal bar, 72–98px for the plan now panel).
- The timeline is horizontally scrollable on mobile; provide a visible "Jump to now" control only when the track overflows.
- Images have a fixed slot and descriptive alt text supplied by content; the placeholder label is not a substitute for alt text.

## Penpot source of truth

- File: `malagueta` — [open in Penpot](http://localhost:9001/#/workspace?file-id=a3bfd1cf-1c6d-8014-8009-0eca708cf2ad)
- File id: `a3bfd1cf-1c6d-8014-8009-0eca708cf2ad`
- Committed snapshot: [`malagueta.penpot`](malagueta.penpot) (Git LFS) — the full file for offline review and collaboration; Penpot remains the live source.
- Pages:
  - `_components` — `a3bfd1cf-1c6d-8014-8009-0eca708cf2ae`
  - `Meal` — `88971f63-45d8-8020-8009-0ee3468c252a`
  - `Plan` — `88971f63-45d8-8020-8009-0ee3468c958c`

Restore points in the file history:

- `before recipe schema v2 design`
- `before malagueta 0.1.0 design system`
- `before components — atoms`
- `before copy and layout fixes`

### Recipe schema v2 — required Penpot changes

Every change this revision needs, in one list:

| Asset | Change |
| --- | --- |
| `MeasurementTag` | New atom, `System=Metric, Imperial` |
| `RecipeSection` | `meta-row` after the description, carrying the tag; all six variants |
| `IngredientList` | Fixed 64px amount column, name fills; optional and `to-taste` content |
| `StepOutline` | Number column uses the same 64px numeric width; step titles align with ingredient names |
| `ActionRow` | Hidden `detail`/`criterion` slot; new `State=CheckDoneness` |
| `TimelineBar` | Hidden `mark` child (`~`); no new variant axis |
| `NowAction` | New `State=CheckDoneness` |
| `NowPanel` | New `CheckDoneness` state in both modes; compact criterion line |
| Tokens | `size.tag.height`, `size.numeric.column.width`, `outline.number-width`, `measurement-tag.*`, `ingredient.amount-width`, `ingredient.optional`, `timeline.estimate.mark*` |
| Frames | Meal: content only. Plan: `Plan / Mobile / In progress` gains an estimated action and `Plan / Mobile / Check doneness` is new |
| Exports | All 18 frames re-rendered |

### Step-row timeline — required Penpot changes

The plan timeline moves from resource lanes to step rows. Every change in one list:

| Asset | Change |
| --- | --- |
| `TimelineLane` | Retire and delete from `_components`. It is never instantiated on the Plan page; the step row is page composition (sticky label + track), not a component |
| `TimelineBar` | No change: same four states and the `~` mark |
| `NowLine` | No change: 2px `nowline.width` / `nowline.color`; instance height spans the bar bands of every row (220px in the reference; the rows region itself is 232px) |
| Tokens | Add `size.128`; `size.timeline.label.width` 96 → 128; rename `size.lane.height` → `size.timeline.row.height` and `timeline.lane.height` → `timeline.row.height`; add `timeline.row.label`, `timeline.row.label-complete`, `timeline.row.label-bg`; retire `timeline.lane.bg`, `timeline.lane.border`, `timeline.grid`, `timeline.axis.width`, `color.timeline.grid`, `size.timeline.axis.width` |
| Frames | All 12 plan frames: five step rows, the reference meal, step names in the label column, no resource words, card height 308, step list renumbered `01`–`05` |
| Exports | All 12 plan frames re-rendered |

Known limitation: [`pages/plan.md`](pages/plan.md) records that concurrent actions inside one step are out of scope for 0.1.0 because a row has a single bar band.

## Exports

All 18 frames are exported as 2× PNG in [`pages/exports/`](pages/exports/). Penpot remains the executable source; the PNGs are the review and handoff reference.

| Page | State | Mobile | Tablet | Desktop |
| --- | --- | --- | --- | --- |
| Meal | Default | `meal-mobile-default` | `meal-tablet-default` | `meal-desktop-default` |
| Meal | No image | `meal-mobile-no-image` | — | — |
| Meal | Invalid time | `meal-mobile-invalid-time` | — | — |
| Meal | Recipe error | `meal-mobile-recipe-error` | — | — |
| Plan | Before start | `plan-mobile-before-start` | `plan-tablet-before-start` | — |
| Plan | In progress | `plan-mobile-in-progress` | `plan-tablet-in-progress` | `plan-desktop-in-progress` |
| Plan | Check doneness | `plan-mobile-check-doneness` | — | — |
| Plan | Behind schedule | `plan-mobile-behind-schedule` | — | `plan-desktop-behind-schedule` |
| Plan | Complete | `plan-mobile-complete` | — | `plan-desktop-complete` |
| Plan | Infeasible | `plan-mobile-infeasible` | `plan-tablet-infeasible` | — |

Each name exists with a `.png` extension. PNGs are rendered from Penpot's SVG output with headless Chrome at `--force-device-scale-factor=2`, with Inter, Montserrat, and Solway loaded from Penpot's Google Fonts mirror. Re-export the frame from Penpot when exact geometry is needed; the page specs carry the numbers.

## Governance

- Tokens follow `primitives → semantic → components`. Component tokens reference semantic tokens; semantic tokens reference primitives. Do not bind a primitive directly to an established component.
- Sizes follow the same hierarchy: primitive `size.<value>` is a raw pixel scale, semantic `size.<role>` names the role, and component tokens reference the semantic token. Never bind a primitive `size.*` value to a component or give a primitive a role name.
- New components or tokens require the design-system approval gate in [`AGENTS.md`](AGENTS.md) before creation.
- Page changes require the page-design approval gate.
- Do not detach component instances on page frames. Do not duplicate a library component onto a page.
- Spacing stays on the 4px grid. Any off-grid exception is a documented decision, not a local adjustment.
- Keep `_components` complete: every state an implementation may need must exist there, even if 0.1.0 does not render it.
- When Penpot and this document diverge, Penpot wins for visuals and tokens; update this document in the same change.

## Token appendix

These tables are generated from the Penpot `primitives`, `semantic`, and `components` token sets. Every value an interface ticket needs is listed here; the Penpot token catalog remains the executable source of truth.

### Primitive tokens

#### Colors

| Token | Value |
| --- | --- |
| `color.cream.vanilla` | #F6ECD1 |
| `color.cream.ivory` | #FCF5E1 |
| `color.cream.floral` | #FDFAF3 |
| `color.mocha.900` | #362B24 |
| `color.mocha.800` | #4A3F37 |
| `color.mocha.700` | #71685D |
| `color.mocha.600` | #857C70 |
| `color.mocha.500` | #999083 |
| `color.mocha.400` | #ADA495 |
| `color.mocha.300` | #C1B8A8 |
| `color.mocha.200` | #D4CDBB |
| `color.mocha.100` | #E8E1CE |
| `color.mocha.50` | #F2EBD8 |
| `color.tangerine.800` | #9E371F |
| `color.tangerine.700` | #B8422A |
| `color.tangerine.600` | #C24428 |
| `color.tangerine.500` | #D64B30 |
| `color.green.700` | #3F723F |
| `color.green.600` | #4A824A |
| `color.green.500` | #569456 |

#### Spacing

| Token | Value |
| --- | --- |
| `spacing.0` | 0 |
| `spacing.4` | 4 |
| `spacing.8` | 8 |
| `spacing.12` | 12 |
| `spacing.16` | 16 |
| `spacing.20` | 20 |
| `spacing.24` | 24 |
| `spacing.32` | 32 |
| `spacing.40` | 40 |
| `spacing.48` | 48 |
| `spacing.64` | 64 |

#### Radii

| Token | Value |
| --- | --- |
| `radius.0` | 0 |
| `radius.4` | 4 |
| `radius.8` | 8 |
| `radius.12` | 12 |
| `radius.999` | 999 |

#### Border widths

| Token | Value |
| --- | --- |
| `border.width.thin` | 1 |
| `border.width.focus` | 2 |

#### Font families

| Token | Value |
| --- | --- |
| `font.family.brand` | Solway |
| `font.family.heading` | Montserrat |
| `font.family.body` | Inter |

#### Font sizes

| Token | Value |
| --- | --- |
| `font.size.11` | 11 |
| `font.size.13` | 13 |
| `font.size.16` | 16 |
| `font.size.19` | 19 |
| `font.size.23` | 23 |
| `font.size.24` | 24 |
| `font.size.28` | 28 |
| `font.size.33` | 33 |
| `font.size.40` | 40 |
| `font.size.48` | 48 |

#### Font weights

| Token | Value |
| --- | --- |
| `font.weight.light` | 300 |
| `font.weight.regular` | 400 |
| `font.weight.medium` | 500 |

#### Letter spacing

| Token | Value |
| --- | --- |
| `tracking.normal` | 0 |
| `tracking.display` | 0.8 |
| `tracking.h1` | 0.7 |
| `tracking.h2` | 0.6 |
| `tracking.h3` | 0.5 |
| `tracking.eyebrow` | 0.7 |

#### Text case

| Token | Value |
| --- | --- |
| `textCase.uppercase` | uppercase |
| `textCase.none` | none |
| `textCase.lowercase` | lowercase |

#### Sizing

| Token | Value |
| --- | --- |
| `size.2` | 2 |
| `size.6` | 6 |
| `size.24` | 24 |
| `size.28` | 28 |
| `size.32` | 32 |
| `size.40` | 40 |
| `size.44` | 44 |
| `size.48` | 48 |
| `size.64` | 64 |
| `size.72` | 72 |
| `size.96` | 96 |
| `size.128` | 128 |
| `size.360` | 360 |
| `size.620` | 620 |
| `size.1280` | 1280 |

### Semantic tokens

#### Colors

| Token | Reference | Resolved |
| --- | --- | --- |
| `color.bg.app` | `color.cream.ivory` | #FCF5E1 |
| `color.bg.surface` | `color.cream.floral` | #FDFAF3 |
| `color.bg.subtle` | `color.cream.vanilla` | #F6ECD1 |
| `color.bg.inset` | `color.mocha.50` | #F2EBD8 |
| `color.bg.hover` | `color.mocha.100` | #E8E1CE |
| `color.bg.pressed` | `color.mocha.200` | #D4CDBB |
| `color.bg.disabled` | `color.mocha.100` | #E8E1CE |
| `color.text.primary` | `color.mocha.900` | #362B24 |
| `color.text.secondary` | `color.mocha.700` | #71685D |
| `color.text.on-accent` | `color.cream.floral` | #FDFAF3 |
| `color.text.disabled` | `color.mocha.400` | #ADA495 |
| `color.border.subtle` | `color.mocha.200` | #D4CDBB |
| `color.border.strong` | `color.mocha.600` | #857C70 |
| `color.border.focus` | `color.tangerine.500` | #D64B30 |
| `color.action.primary.bg` | `color.tangerine.700` | #B8422A |
| `color.action.primary.bg-hover` | `color.tangerine.600` | #C24428 |
| `color.action.primary.bg-pressed` | `color.tangerine.800` | #9E371F |
| `color.action.primary.text` | `color.cream.floral` | #FDFAF3 |
| `color.action.secondary.bg` | `color.cream.floral` | #FDFAF3 |
| `color.action.secondary.text` | `color.mocha.900` | #362B24 |
| `color.action.secondary.border` | `color.mocha.600` | #857C70 |
| `color.attention.now` | `color.tangerine.500` | #D64B30 |
| `color.attention.urgent` | `color.tangerine.700` | #B8422A |
| `color.decorative.positive` | `color.green.500` | #569456 |
| `color.timeline.bar.upcoming` | `color.mocha.200` | #D4CDBB |
| `color.timeline.bar.active` | `color.tangerine.500` | #D64B30 |
| `color.timeline.bar.complete` | `color.mocha.600` | #857C70 |
| `color.timeline.bar.overdue` | `color.tangerine.700` | #B8422A |

#### Spacing and radius

| Token | Reference | Resolved |
| --- | --- | --- |
| `inset.xs` | `spacing.4` | 4 |
| `inset.sm` | `spacing.8` | 8 |
| `inset.md` | `spacing.12` | 12 |
| `inset.lg` | `spacing.16` | 16 |
| `inset.xl` | `spacing.24` | 24 |
| `stack.xs` | `spacing.4` | 4 |
| `stack.sm` | `spacing.8` | 8 |
| `stack.md` | `spacing.12` | 12 |
| `stack.lg` | `spacing.16` | 16 |
| `stack.xl` | `spacing.24` | 24 |
| `stack.2xl` | `spacing.32` | 32 |
| `section.sm` | `spacing.24` | 24 |
| `section.md` | `spacing.32` | 32 |
| `section.lg` | `spacing.48` | 48 |
| `section.xl` | `spacing.64` | 64 |
| `page.mobile` | `spacing.16` | 16 |
| `page.tablet` | `spacing.24` | 24 |
| `page.desktop` | `spacing.32` | 32 |
| `radius.control` | `radius.4` | 4 |
| `radius.card` | `radius.8` | 8 |
| `radius.pill` | `radius.999` | 999 |

#### Sizing

| Token | Reference | Resolved |
| --- | --- | --- |
| `size.indicator.line` | `size.2` | 2 |
| `size.indicator.dot` | `size.6` | 6 |
| `size.checkbox.size` | `size.24` | 24 |
| `size.tag.height` | `size.24` | 24 |
| `size.bar.height` | `size.28` | 28 |
| `size.status.height` | `size.28` | 28 |
| `size.timeline.row.height` | `size.40` | 40 |
| `size.target.min` | `size.44` | 44 |
| `size.control.height` | `size.48` | 48 |
| `size.input.height` | `size.48` | 48 |
| `size.topbar.height` | `size.64` | 64 |
| `size.numeric.column.width` | `size.64` | 64 |
| `size.now-panel.compact.height` | `size.72` | 72 |
| `size.timeline.label.width` | `size.128` | 128 |
| `size.rail.width` | `size.360` | 360 |
| `size.measure.width` | `size.620` | 620 |
| `size.page.max.width` | `size.1280` | 1280 |

#### Elevation

| Token | Value |
| --- | --- |
| `elevation.now-panel` | [{"offsetX":"0","offsetY":"8","blur":"24","spread":"0","color":"rgba(54,43,36,0.10)","inset":false}] |

#### Typography

| Token | Family | Size | Weight | Line height | Tracking | Case |
| --- | --- | --- | --- | --- | --- | --- |
| `type.wordmark` | Solway | 24 | 400 | 1.17 | 0 | lowercase |
| `type.display.sm` | Montserrat | 40 | 300 | 1.1 | 0.8 | uppercase |
| `type.display.lg` | Montserrat | 48 | 300 | 1.08 | 0.8 | uppercase |
| `type.h1` | Montserrat | 33 | 300 | 1.21 | 0.7 | uppercase |
| `type.h2` | Montserrat | 28 | 300 | 1.21 | 0.6 | uppercase |
| `type.h3` | Montserrat | 23 | 300 | 1.22 | 0.5 | uppercase |
| `type.eyebrow` | Inter | 11 | 500 | 1.27 | 0.7 | uppercase |
| `type.body.lg` | Inter | 19 | 400 | 1.47 | 0 | none |
| `type.body.md` | Inter | 16 | 400 | 1.5 | 0 | none |
| `type.body.sm` | Inter | 13 | 400 | 1.38 | 0 | none |
| `type.label.md` | Inter | 16 | 500 | 1.25 | 0 | none |
| `type.label.sm` | Inter | 13 | 500 | 1.23 | 0 | none |
| `type.timer` | Inter | 28 | 500 | 1.14 | 0 | none |
| `type.time` | Inter | 16 | 500 | 1.25 | 0 | none |

### Component tokens

Each component token references a semantic token; the resolved value is shown for implementation convenience.

#### `button.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `button.primary.bg` | `color.action.primary.bg` | #B8422A |
| `button.primary.bg-hover` | `color.action.primary.bg-hover` | #C24428 |
| `button.primary.bg-pressed` | `color.action.primary.bg-pressed` | #9E371F |
| `button.primary.text` | `color.action.primary.text` | #FDFAF3 |
| `button.secondary.bg` | `color.action.secondary.bg` | #FDFAF3 |
| `button.secondary.text` | `color.action.secondary.text` | #362B24 |
| `button.secondary.border` | `color.action.secondary.border` | #857C70 |
| `button.quiet.text` | `color.text.primary` | #362B24 |
| `button.quiet.bg-hover` | `color.bg.hover` | #E8E1CE |
| `button.disabled.bg` | `color.bg.disabled` | #E8E1CE |
| `button.focus` | `color.border.focus` | #D64B30 |
| `button.radius` | `radius.control` | 4 |
| `button.padding-x` | `spacing.20` | 20 |
| `button.padding-y` | `spacing.12` | 12 |
| `button.height` | `size.control.height` | 48 |
| `button.gap` | `spacing.8` | 8 |
| `button.secondary.bg-hover` | `color.bg.hover` | #E8E1CE |
| `button.secondary.bg-pressed` | `color.bg.pressed` | #D4CDBB |
| `button.quiet.bg-pressed` | `color.bg.pressed` | #D4CDBB |
| `button.disabled.text` | `color.mocha.600` | #857C70 |

#### `field.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `field.bg` | `color.bg.surface` | #FDFAF3 |
| `field.text` | `color.text.primary` | #362B24 |
| `field.placeholder` | `color.text.secondary` | #71685D |
| `field.border` | `color.border.strong` | #857C70 |
| `field.border-focus` | `color.border.focus` | #D64B30 |
| `field.border-error` | `color.attention.urgent` | #B8422A |
| `field.radius` | `radius.control` | 4 |
| `field.padding-x` | `spacing.12` | 12 |
| `field.height` | `size.input.height` | 48 |
| `field.label` | `color.text.primary` | #362B24 |
| `field.helper` | `color.text.secondary` | #71685D |
| `field.error` | `color.attention.urgent` | #B8422A |
| `field.disabled.bg` | `color.bg.disabled` | #E8E1CE |
| `field.disabled.text` | `color.text.disabled` | #ADA495 |
| `field.border-disabled` | `color.border.subtle` | #D4CDBB |

#### `checkbox.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `checkbox.size` | `size.checkbox.size` | 24 |
| `checkbox.radius` | `radius.4` | 4 |
| `checkbox.bg` | `color.bg.surface` | #FDFAF3 |
| `checkbox.border` | `color.border.strong` | #857C70 |
| `checkbox.checked.bg` | `color.action.primary.bg` | #B8422A |
| `checkbox.checked.mark` | `color.action.primary.text` | #FDFAF3 |
| `checkbox.focus` | `color.border.focus` | #D64B30 |
| `checkbox.disabled.bg` | `color.bg.disabled` | #E8E1CE |
| `checkbox.bg-hover` | `color.bg.hover` | #E8E1CE |
| `checkbox.checked.bg-hover` | `color.action.primary.bg-hover` | #C24428 |
| `checkbox.disabled.border` | `color.border.subtle` | #D4CDBB |
| `checkbox.disabled.mark` | `color.text.disabled` | #ADA495 |

#### `image.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `image.bg` | `color.bg.subtle` | #F6ECD1 |
| `image.border` | `color.border.subtle` | #D4CDBB |
| `image.radius` | `radius.card` | 8 |
| `image.label` | `color.text.secondary` | #71685D |
| `image.mark` | `color.mocha.400` | #ADA495 |

#### `status.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `status.bg` | `color.bg.inset` | #F2EBD8 |
| `status.text` | `color.text.secondary` | #71685D |
| `status.attention` | `color.attention.urgent` | #B8422A |
| `status.complete` | `color.text.primary` | #362B24 |
| `status.dot.complete` | `color.decorative.positive` | #569456 |
| `status.dot.attention` | `color.attention.urgent` | #B8422A |
| `status.radius` | `radius.pill` | 999 |
| `status.dot.size` | `size.indicator.dot` | 6 |
| `status.height` | `size.status.height` | 28 |
| `status.padding-x` | `spacing.12` | 12 |
| `status.padding-y` | `spacing.4` | 4 |
| `status.gap` | `spacing.8` | 8 |
| `status.dot.neutral` | `color.text.secondary` | #71685D |

#### `now.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `now.panel.bg` | `color.bg.surface` | #FDFAF3 |
| `now.panel.border` | `color.border.subtle` | #D4CDBB |
| `now.panel.radius` | `radius.card` | 8 |
| `now.panel.shadow` | `elevation.now-panel` | [{"offsetX":0,"offsetY":8,"blur":24,"spread":0,"color":"#362b24","inset":false}] |
| `now.panel.padding` | `spacing.16` | 16 |
| `now.panel.gap` | `spacing.12` | 12 |
| `now.label` | `color.attention.urgent` | #B8422A |
| `now.action.title` | `color.text.primary` | #362B24 |
| `now.action.meta` | `color.text.secondary` | #71685D |
| `now.timer` | `color.text.primary` | #362B24 |
| `now.compact.height` | `size.now-panel.compact.height` | 72 |
| `now.panel.divider` | `color.border.subtle` | #D4CDBB |

#### `next.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `next.item.time` | `color.text.secondary` | #71685D |

#### `timeline.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `timeline.row.height` | `size.timeline.row.height` | 40 |
| `timeline.bar.height` | `size.bar.height` | 28 |
| `timeline.bar.radius` | `radius.4` | 4 |
| `timeline.estimate.mark` | `color.text.on-accent` | #FDFAF3 |
| `timeline.estimate.mark-muted` | `color.text.secondary` | #71685D |
| `timeline.label.width` | `size.timeline.label.width` | 128 |
| `timeline.bar.upcoming` | `color.timeline.bar.upcoming` | #D4CDBB |
| `timeline.bar.active` | `color.timeline.bar.active` | #D64B30 |
| `timeline.bar.complete` | `color.timeline.bar.complete` | #857C70 |
| `timeline.bar.overdue` | `color.timeline.bar.overdue` | #B8422A |
| `timeline.now.line` | `color.attention.now` | #D64B30 |
| `timeline.row.label` | `color.text.primary` | #362B24 |
| `timeline.row.label-complete` | `color.text.secondary` | #71685D |
| `timeline.row.label-bg` | `color.bg.surface` | #FDFAF3 |
| `timeline.label.text` | `color.text.secondary` | #71685D |

`timeline.now.line` remains in the token set as an alias of `color.attention.now`; the `NowLine` component instance binds `nowline.width` and `nowline.color`, which resolve to the same 2px line and #D64B30.

#### `step.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `step.bg` | `color.bg.surface` | #FDFAF3 |
| `step.border` | `color.border.subtle` | #D4CDBB |
| `step.radius` | `radius.card` | 8 |
| `step.padding` | `spacing.16` | 16 |
| `step.gap` | `spacing.8` | 8 |
| `step.title` | `color.text.primary` | #362B24 |
| `step.meta` | `color.text.secondary` | #71685D |
| `step.active.border` | `color.attention.now` | #D64B30 |
| `step.complete.text` | `color.text.secondary` | #71685D |
| `step.partial.text` | `color.text.secondary` | #71685D |

#### `action.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `action.row.padding` | `spacing.8` | 8 |
| `action.row.gap` | `spacing.8` | 8 |
| `action.row.title` | `color.text.primary` | #362B24 |
| `action.row.meta` | `color.text.secondary` | #71685D |
| `action.row.active` | `color.attention.urgent` | #B8422A |
| `action.row.overdue` | `color.attention.urgent` | #B8422A |
| `action.row.checked` | `color.text.secondary` | #71685D |

#### `ingredient.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `ingredient.text` | `color.text.primary` | #362B24 |
| `ingredient.amount` | `color.text.secondary` | #71685D |
| `ingredient.gap` | `spacing.8` | 8 |
| `ingredient.row-gap` | `stack.xs` | 4 |
| `ingredient.amount-width` | `size.numeric.column.width` | 64 |
| `ingredient.optional` | `color.text.secondary` | #71685D |

#### `measurement-tag.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `measurement-tag.bg` | `color.bg.inset` | #F2EBD8 |
| `measurement-tag.text` | `color.text.secondary` | #71685D |
| `measurement-tag.radius` | `radius.pill` | 999 |
| `measurement-tag.height` | `size.tag.height` | 24 |
| `measurement-tag.padding-x` | `inset.sm` | 8 |
| `measurement-tag.padding-y` | `inset.xs` | 4 |

#### `outline.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `outline.text` | `color.text.primary` | #362B24 |
| `outline.meta` | `color.text.secondary` | #71685D |
| `outline.gap` | `spacing.8` | 8 |
| `outline.number` | `color.text.secondary` | #71685D |
| `outline.number-width` | `size.numeric.column.width` | 64 |

#### `recipe.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `recipe.gap` | `section.md` | 32 |
| `recipe.title` | `color.text.primary` | #362B24 |
| `recipe.description` | `color.text.secondary` | #71685D |
| `recipe.meta` | `color.text.secondary` | #71685D |
| `recipe.card.bg` | `color.bg.surface` | #FDFAF3 |
| `recipe.card.radius` | `radius.card` | 8 |
| `recipe.card.border` | `color.border.subtle` | #D4CDBB |

#### `topbar.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `topbar.height` | `size.topbar.height` | 64 |
| `topbar.bg` | `color.bg.app` | #FCF5E1 |
| `topbar.border` | `color.border.subtle` | #D4CDBB |
| `topbar.wordmark` | `color.text.primary` | #362B24 |

#### `notice.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `notice.bg` | `color.bg.subtle` | #F6ECD1 |
| `notice.border` | `color.border.subtle` | #D4CDBB |
| `notice.radius` | `radius.card` | 8 |
| `notice.padding` | `spacing.16` | 16 |
| `notice.title` | `color.text.primary` | #362B24 |
| `notice.text` | `color.text.secondary` | #71685D |
| `notice.attention` | `color.attention.urgent` | #B8422A |

#### `error.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `error.bg` | `color.bg.subtle` | #F6ECD1 |
| `error.border` | `color.border.subtle` | #D4CDBB |
| `error.text` | `color.text.primary` | #362B24 |
| `error.meta` | `color.text.secondary` | #71685D |
| `error.radius` | `radius.card` | 8 |
| `error.padding` | `spacing.16` | 16 |

#### `nowline.*`

| Token | Reference | Resolved |
| --- | --- | --- |
| `nowline.width` | `size.indicator.line` | 2 |
| `nowline.color` | `color.attention.now` | #D64B30 |

