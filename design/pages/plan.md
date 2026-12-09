# Plan Page — `/meals/[slug]/plan?serve=HH:MM`

## Purpose

The plan page is the execution surface. It answers three questions in glance order:

1. **Now** — what do I do at this moment?
2. **Timeline** — what is happening across resources, and where am I in time?
3. **Steps** — what comes next, and what exactly does the active step contain?

It is functional, not editorial. The meal page decides what to cook; this page runs it.

- **Route:** `/meals/[slug]/plan?serve=HH:MM`
- **Penpot page:** `Plan`
- **States:** before start, in progress, behind schedule, complete, infeasible.
- **Primary interaction:** complete actions. Every other control is secondary.

## Frame matrix

| Breakpoint | Frame | Size | State |
| --- | --- | --- | --- |
| Mobile | `Plan / Mobile / Before start` | 390×844 | Waiting for the first action |
| Mobile | `Plan / Mobile / In progress` | 390×844 | Active action, on time |
| Mobile | `Plan / Mobile / Behind schedule` | 390×844 | Active action, 2 min overdue |
| Mobile | `Plan / Mobile / Complete` | 390×844 | All actions done |
| Mobile | `Plan / Mobile / Infeasible` | 390×844 | No feasible plan for 19:30 |
| Tablet | `Plan / Tablet / Before start` | 768×1024 | Waiting, full now panel in the rail |
| Tablet | `Plan / Tablet / In progress` | 768×1024 | Active action, rail with reset and details |
| Tablet | `Plan / Tablet / Infeasible` | 768×1024 | Conflict notice, no timeline |
| Desktop | `Plan / Desktop / In progress` | 1440×900 | Two-column workspace, reset in the header |
| Desktop | `Plan / Desktop / Behind schedule` | 1440×900 | Overdue styling across panel, timeline, steps |
| Desktop | `Plan / Desktop / Complete` | 1440×900 | Completion summary in the rail |

Mobile is the reference for every state. Tablet covers the waiting and conflict compositions in the wider layout. Desktop covers the execution and completion compositions. The two desktop states without a frame (before start, infeasible) reuse the tablet composition with the desktop column widths defined below; no new component or visual decision is introduced.

## Layout

### Shared shell

- `Topbar` 64px, full width, `color.bg.app`, 1px bottom border `color.border.subtle`.
- Left: `Wordmark`, linked to the meal page.
- Right: `Serve 19:30`, 13px, `color.text.primary`.
- Page background `color.bg.app` (`#FCF5E1`).
- No tabs, icons, theme control, or secondary navigation.

### Mobile — 390px

- Page gutter 16px, content width 358px.
- The compact now panel is sticky at y=64, directly below the topbar, 390×72. Page content scrolls beneath it.
- Content order and positions from the top of the page:
  - Eyebrow `PLAN` at y=152; `PlanStatus` pill immediately to its right at y=146.
  - Meal name at y=178, `type.h1`, uppercase.
  - Meta at y=226, `type.body.sm`, secondary: `Serve 19:30 · 4 servings · 4 steps`.
  - Timeline card at y=272, 358×204.
  - `STEPS` label at y=500.
  - Step rows from y=526, 358 wide, 8px apart.
- Reset sits after the last step, 24px below it, 358×48 Quiet (`Reset plan`), followed by 32px bottom padding.
- No side rail. The now panel is the only persistent element; it is not dismissible.

### Tablet — 768px

- Page gutter 24px. Two columns:
  - Left column 416px at x=24.
  - Right rail 280px at x=464 (24px gap).
- Header:
  - Eyebrow `PLAN` at y=88; `PlanStatus` pill at y=84 immediately after it.
  - Meal name at y=114, `type.display.sm`.
  - Meta at y=164.
- Left column:
  - Timeline card at y=204, 416×204.
  - `STEPS` label at y=432.
  - Step rows from y=458, 416 wide, 8px apart.
- Right rail:
  - `NowPanel` `Mode=Full` at y=204, 280 wide.
  - `Reset plan` directly below the panel, full rail width 280×48, Quiet.
  - Divider, `PLAN DETAILS` label, then four key/value rows.
  - The rail starts aligned with the timeline. When the page scrolls, the rail sticks 24px below the topbar (y=88).
- Infeasible: no columns. The notice is 480px wide at x=24, y=204; the help line sits 30px below the notice.

### Desktop — 1440px

- Outer margin 80px. Two columns:
  - Left column 872px at x=80.
  - Right rail 360px at x=1000 (48px gap). Right edge at 1360.
- Header:
  - Eyebrow `PLAN` at y=88; `PlanStatus` pill at y=84.
  - Meal name at y=114, `type.display.lg`.
  - Meta at y=184, 640px wide.
  - `Reset plan` in the header at x=1229, y=114, 120×48, Quiet.
- Left column:
  - Timeline card at y=224, 872×204.
  - `STEPS` label at y=452.
  - Step rows from y=478, 872 wide, 8px apart.
- Right rail:
  - `NowPanel` `Mode=Full` at y=224, 360 wide.
  - Divider, `PLAN DETAILS` label, four key/value rows.
  - The rail sticks 24px below the topbar when the page scrolls.
- No sticky action bar anywhere.

## Plan status

`PlanStatus` is a pill with one 6px dot and a text label. It appears next to the `PLAN` eyebrow at every breakpoint, and never inside the now panel on tablet/desktop (the panel has its own eyebrow).

| State | Label | Dot | Notes |
| --- | --- | --- | --- |
| Before start | `Starts 18:00` | `color.text.secondary` | Static until the first action starts |
| In progress | `In progress` | `color.decorative.positive` | Green is positive/decorative only |
| Behind schedule | `Behind schedule` | `color.attention.urgent` | Always paired with the overdue copy |
| Complete | `Complete` | `color.decorative.positive` | Text uses `color.text.primary` |

The infeasible state has no status pill: there is no plan to describe.

## Timeline

The timeline is a read-only Gantt view. It answers "what is running, on which resource, and when", not "what should I tap". Actions are completed in the step list, not by clicking bars.

### Card

- Surface `color.bg.surface`, 1px `color.border.subtle` border, radius 8, no shadow.
- Header 40px: `TIMELINE` eyebrow at 16px inset; the window range `18:00–20:00` in `type.body.sm` at x=96; `Jump to now` right-aligned at 16px inset on mobile when the track overflows.
- Scroll viewport: 12px inset on each side; 148px high.
- The viewport is clipped. The lane label column is sticky at the left; the track scrolls beneath it.

### Window and scale

The window starts at the first action start rounded down to the previous 30 minutes, and ends at the serve time rounded up to the next 30 minutes plus 30 minutes. For the reference meal: start 18:00, serve 19:30, window 18:00–20:00 (120 minutes).

| Breakpoint | Scale | Track width (120 min) | Gutter | Viewport |
| --- | --- | --- | --- | --- |
| Mobile | 4 px/min | 480px | 56px | 334px, horizontally scrollable |
| Tablet | 2.8 px/min | 336px | 48px | 392px, fits |
| Desktop | 6.5 px/min | 780px | 64px | 848px, fits |

- Mobile uses a fixed 4 px/min scale so bars keep a consistent size while the track scrolls.
- Tablet and desktop compute px/min from the available track width, so the whole window fits without scrolling.
- The gutter holds the resource label. Mobile 56px (48px label + 8px), tablet 48px (40px + 8px), desktop 64px (56px + 8px).
- A 30-minute tick sits at every 30 minutes. Tick labels are 13/400 secondary, first label left-aligned to the track start, last label right-aligned to the track end.
- One lane per resource used by the plan, in first-use order. Lane height 40px; bar height 28px, vertically centered; bar radius 4.
- Bars are positioned by absolute clock time: `x = gutter + (start − windowStart) × pxPerMin`; `width = durationMin × pxPerMin`, minimum 12px so a 5-minute action stays visible.
- Adjacent actions on the same lane touch exactly; they never overlap. An overlap is a scheduling bug, not a visual state.

### Bar states

| State | Fill | Meaning |
| --- | --- | --- |
| Upcoming | `color.timeline.bar.upcoming` (`#D4CDBB`) | Not started |
| Active | `color.timeline.bar.active` (`#D64B30`) | The action promoted in the now panel |
| Complete | `color.timeline.bar.complete` (`#857C70`) | Checked complete |
| Overdue | `color.timeline.bar.overdue` (`#B8422A`) | Past its planned end and not complete |

Bars carry no text. Their accessible name is `{action name}, {start}–{end}, {resource}, {state}`.

### Now line

- 2px vertical line, `color.timeline.now.line` (`#D64B30`), spanning all lanes from the lane top to the lane bottom (124px in the reference).
- Positioned at `gutter + (now − windowStart) × pxPerMin`.
- Visible in In progress, Behind schedule, and Complete. Hidden in Before start because now is before the window.
- In Complete the line sits at the serve time.
- The line is decorative; the now panel carries the textual time.

### Jump to now

- Text link `Jump to now`, 13/500, `color.text.primary`, at the card header's right edge.
- Shown only when the track overflows the viewport and there is a now line to reach. In 0.1.0 that means mobile In progress and Behind schedule.
- Hidden on tablet and desktop (the window fits), in Before start (no now line), and in Complete (the plan is over; the line is at the serve time and no action is needed).
- Clicking scrolls the track so the now line sits at 40% of the viewport width. With reduced motion, jump without animation.

### Empty and dense timelines

- A resource with no actions in the window does not get a lane.
- If more than five lanes would be needed, the timeline scrolls vertically inside the 148px viewport, with the same 12px inset. The 0.1.0 reference has three lanes and does not scroll vertically.
- If a plan's window exceeds two hours, the scale stays fixed per breakpoint and the track scrolls; the header range updates to the real start and end.

## Steps

The step list is the only place where actions are completed.

### Step row

- 358px mobile, 416px tablet, 872px desktop.
- Surface `color.bg.surface`, 1px `color.border.subtle`, radius 8, no shadow.
- Padding 16px. Collapsed height 78px. Expanded height is content-driven:
  - 254px reference when the description wraps to three lines (mobile and tablet).
  - 210px reference when it wraps to one line (desktop).
  - The row grows with its description and action rows; it never clips.
- Active row border is 2px `color.attention.now` (`#D64B30`). All other rows use the 1px subtle border.
- Header: step number `01` in 11/500 secondary; title 16/500 primary; disclosure `Details` / `Hide` in 13/400 secondary, right-aligned.
- Meta line 13/400 secondary, 8px below the title.

### Step states

| State | Meta | Disclosure | Rows |
| --- | --- | --- | --- |
| Collapsed | `3 actions · 18 min` | `Details` | Hidden |
| Active collapsed | `1 of 2 done · 8 min left` | `Details` | Hidden |
| Active expanded | `1 of 2 done · 8 min left` | `Hide` | Description + action rows |
| Complete | `Done · 18 min` | `Details` | Hidden |
| Partial | `2 of 3 done` | `Details` | Hidden; not rendered in 0.1.0 |

The active step auto-expands on load and after an action is checked. Every other step starts collapsed. Expansion is manual and does not change the plan. Opening one step does not force others closed; on mobile, only one expanded step is kept open to protect the glance, and opening another collapses the previous one.

### Expanded step content

1. Header and meta.
2. Description prose in 16/24 secondary. Lorem ipsum is allowed here only.
3. Action rows, 40px high, 8px apart.

Action row anatomy: checkbox 24×24 at the left; action name 13/500; meta 13/400 right-aligned (resource and duration, or the live state). Row padding 8px. The checkbox hit target is at least 44×44 even though the box is 24×24.

| Action row state | Checkbox | Name | Meta |
| --- | --- | --- | --- |
| Unchecked | Unchecked, default | `color.text.primary` | `Oven · 8 min` secondary |
| Active | Unchecked, default | `color.attention.urgent` | `Now · 8 min left` secondary |
| Ready | Unchecked, hover/focus affordance | primary | `Ready · 8 min` |
| Overdue | Unchecked | `color.attention.urgent` | `Overdue · 2 min` |
| Checked | Checked, tangerine fill | secondary | `Done · 14 min` secondary |

The reference active step is `02 Bake the fish`: `1 of 2 done · 8 min left`, with one checked action `Season the fish · Done · 14 min` and one active action `Baste the fish · Now · 8 min left`. A checked action stays visible while the step is expanded; it is not removed.

### Completion

- Checking an action updates the count, the step meta, the timeline bar when the action finishes, and the now panel.
- Checking the last action in the active step marks the step Complete and promotes the next incomplete step.
- Checking the last action in the plan switches the page to Complete.
- An action cannot be unchecked after the plan is complete; the reset action is the way back.
- There is no drag, reorder, or time editing on this page. The plan is a contract produced by the scheduler.

## Now panel

The now panel is the glance layer. It has two modes and four states.

### Modes

| Mode | Used at | Size | Behavior |
| --- | --- | --- | --- |
| Compact | Mobile | 390×72 | Sticky below the topbar; one line of context, one line of action |
| Full | Tablet, desktop | 280 or 360 wide | Sticky rail; context, instruction, upcoming list |

The panel always has a surface fill, 1px subtle border, radius 8, and the single soft shadow (`0 8 24`, 10% mocha). It is the only shadowed element on the page.

### States

| State | Eyebrow | Timer / time | Title | Meta | Upcoming |
| --- | --- | --- | --- | --- | --- |
| Waiting | `NEXT AT 18:00` (compact) / `NEXT` (full) | `in 12 min` (compact only) | `Preheat the oven` | `Oven · 10 min` | The two actions after the waiting action |
| Active | `NOW` | `8:00` | `Baste the fish` | `8 min left · Oven` | The next three actions |
| Overdue | `OVERDUE BY 2 MIN` (compact) / `OVERDUE` (full) | `+2:00` | `Baste the fish` | `Overdue by 2 min · Oven` | The next three actions |
| Complete | `COMPLETE` (compact) / `SUMMARY` (full) | `19:30` | `Meal complete` | `Served at 19:30 · 3 components · 4 steps` | Replaced by the completion note |

- **Timer format:** remaining time is `M:SS` (`8:00`); the waiting countdown is `in N min`; overtime is `+M:SS` (`+2:00`). The countdown and the compact time are 16/500 primary; the full panel shows 28/500 primary for Active and Overdue and the serve time for Complete. The full waiting panel has no countdown: the `PlanStatus` pill beside `PLAN` already states when the plan starts.
- **Instruction:** the full Active and Overdue panels show one short instruction (16/24 secondary). It is the "look" cue for the current action. Lorem ipsum is allowed here only.
- **Upcoming:** rows of clock time (13/500), action name (13/400), duration (13/400 secondary). The active action is not repeated in the list. A duration of `—` is used only for `Serve` and other zero-duration actions.
- **Compact action:** `Open` scrolls to and expands the matching step. On Complete, the action is `View meal` and navigates to `/meals/[slug]`.
- **Completion note (full):** `All actions are done. The timeline and steps stay available below.` in 13/400 secondary.
- **`Mode=Full, State=Multiple`** exists in `_components` for concurrent promoted actions. 0.1.0 promotes one action at a time; the other concurrent work is visible in the timeline and the upcoming list. Do not render the Multiple layout on this page yet.

On mobile the compact panel is the only now surface; tapping `Open` is how the step list comes into view. On tablet and desktop the full panel sits in the rail and the steps remain visible in the left column.

## Plan details

The rail ends with a divider and `PLAN DETAILS`:

| Row | Example | Source |
| --- | --- | --- |
| Starts | `18:00` | First action start |
| Serve | `19:30` | Requested serve time |
| Duration | `1 h 30 min` | Serve minus start |
| Resources | `3` | Distinct resources used |

Rows are 26px apart. Labels and values are 13/400; labels secondary, values primary, right-aligned. There are no additional metadata rows in 0.1.0.

## State compositions

### Before start

- The now panel Waiting state is the hero: the first action, the page status pill with the start time, and the resource.
- Compact copy: eyebrow `NEXT AT 18:00`, timer `in 12 min`, title `Preheat the oven`, action `Open`.
- Full copy: eyebrow `NEXT`, title `Preheat the oven`, meta `Oven · 10 min`, then `UPCOMING` with `18:10 Baste the fish 8 min` and `18:18 Turn the potatoes 10 min`. The waiting action is not repeated in the upcoming list, and the panel carries no second countdown.
- All timeline bars are Upcoming. The now line is hidden.
- All steps are collapsed with `N actions · X min`.
- The compact waiting timer counts down in whole minutes. At `in 0 min`, the page switches to In progress without a reload.

### In progress

- One action is promoted. Its step is active and expanded.
- Compact copy: `NOW`, `8:00`, `Baste the fish`, `Open`.
- Full copy: `NOW`, `In progress`, `Baste the fish`, timer `8:00`, meta `8 min left · Oven`, instruction, then `UPCOMING` with `19:02 Turn the potatoes 10 min`, `19:22 Rest the fish 5 min`, `19:30 Serve —`.
- Timeline: complete bars mocha, the promoted action bar tangerine, upcoming bars mocha 200. Now line at 18:52.
- Steps: `01 Prepare the fish` Complete (`Done · 18 min`); `02 Bake the fish` ActiveExpanded with `1 of 2 done · 8 min left`; `03` and `04` Collapsed.

### Behind schedule

- The same composition as In progress with overdue treatment. The state is decided by comparing the current action's planned end with the clock, not by a manual toggle.
- Compact copy: `OVERDUE BY 2 MIN`, `+2:00`, `Baste the fish`, `Open`.
- Full copy: `OVERDUE`, `Behind schedule`, `Baste the fish`, timer `+2:00`, meta `Overdue by 2 min · Oven`.
- The overdue bar uses `#B8422A`; the active action name stays tangerine. The now line sits at 18:56.
- The step keeps the active treatment; its meta may show fewer minutes left than the on-time state. The word "Overdue" is always present, so color is never the only cue.
- Behind schedule is not a modal or a banner. The user keeps cooking; the page only changes emphasis.

### Complete

- All actions are checked; every timeline bar is Complete; the now line sits at the serve time (19:30).
- Mobile compact copy: `COMPLETE`, `19:30`, `Meal complete`, `View meal`.
- Full copy: `SUMMARY`, `Complete`, `Meal complete`, `Served at 19:30 · 3 components · 4 steps`, note `All actions are done. The timeline and steps stay available below.`
- Every step is Complete and collapsed (`Done · X min`). Details remain available.
- `Reset plan` remains available: desktop in the header, tablet in the rail, mobile after the steps.
- The timeline stays visible for reference; it is not replaced by a summary image.

### Infeasible

- The plan cannot fit the requested serve time. The page keeps the topbar and meal header, then replaces the now panel, timeline, and steps with the conflict notice.
- `InfeasibleNotice` 358×211 on mobile, 480×240 on tablet. Surface `color.bg.subtle`, 1px subtle border, radius 8.
- Copy:
  - Eyebrow `CONFLICT`.
  - Title `This meal can't be ready by 19:30` (23/300 uppercase, may wrap).
  - Body `The earliest feasible serve time is 20:15.` (16/400 secondary).
  - Primary `Use 20:15`, 106×48 on mobile / 116×48 on tablet.
  - Quiet `Change serve time`, 160×48 on mobile / 184×48 on tablet.
- Help line below the notice, 13/400 secondary, 28px below on mobile and 30px below on tablet:
  - Mobile: `Adjust the serve time or the recipes to build a plan.`
  - Tablet: `Nothing has been scheduled. Change the serve time to 20:15 or later, or remove a recipe.`
- `Use 20:15` recomputes the plan for the earliest feasible time and stays on the page with the new `serve` query. `Change serve time` returns to the meal page with the serve-time field focused.
- No status pill, no timeline, no now panel, no steps. Nothing has been scheduled; do not show an empty timeline or a disabled step list.
- The conflict is a page state, not a toast or a modal. It must survive a reload because the query still requests the infeasible time.

## Reset plan

Reset returns the plan to Before start and clears action completion. It never changes the serve time or the meal.

- Desktop: 120×48 Quiet button in the header, right-aligned.
- Tablet: 280×48 Quiet button directly below the now panel, above the details divider.
- Mobile: 358×48 Quiet button after the last step, 24px below it.
- It opens a confirmation before clearing progress. 0.1.0 uses the browser-native confirm with the text `Reset this plan? This clears action progress.`; no custom dialog is part of the 0.1.0 library. Cancel leaves everything untouched.
- After reset, the page shows Before start, the first action is promoted, and all checkboxes are unchecked.

## Motion and live updates

- The timer updates once per second in the panel. Announce minute changes to assistive technology at most once per minute; do not announce every second.
- When the promoted action changes, the panel crossfades its content over 120ms and the previous step collapses as the next expands.
- When an action is checked, the row updates immediately; the timeline bar and step meta update without a page reload.
- Respect `prefers-reduced-motion`: use instant state changes and no crossfade.
- No confetti, no celebration animation, no sound.

## Accessibility and interaction

- The compact panel is a landmark region with the label `Now`; the full rail panel is a complementary region.
- Actions are checkboxes with real labels, not clickable divs. The checkbox visual is 24×24; the hit area is at least 44×44.
- Timeline bars are non-interactive and have accessible names; they are not focus stops.
- The now line has a text equivalent in the panel (`Now`, clock time) and is not announced on its own.
- `Jump to now` is a button, not a link, and receives focus like any control.
- Focus is a 2px Tangerine 500 ring. The compact panel is opaque and 72px tall; the step list scrolls beneath it, and a focused control is scrolled to 16px below the panel, never underneath it.
- Status and overdue state always pair color with a text label.
- The mobile timeline is horizontally scrollable with keyboard and touch; the lane labels stay visible.
- The reset confirmation is keyboard accessible; focus returns to the reset button on cancel.

## Implementation mapping

| UI region | Component |
| --- | --- |
| Topbar | `Topbar` Context=Plan + `Wordmark` |
| Page status | `PlanStatus` State=BeforeStart/InProgress/BehindSchedule/Complete |
| Mobile now panel | `NowPanel` Mode=Compact, State=Waiting/Active/Complete |
| Rail now panel | `NowPanel` Mode=Full, State=Waiting/Active/Complete |
| Current action | `NowAction` State=Active/Ready/Overdue |
| Upcoming rows | `NextAction` |
| Timeline card | Page composition; `TimelineLane`, `TimelineBar`, `NowLine` |
| Timeline lanes | `TimelineLane` State=Idle/Active/Complete |
| Timeline bars | `TimelineBar` State=Upcoming/Active/Complete/Overdue |
| Now line | `NowLine` |
| Steps | `StepRow` State=Collapsed/Expanded/ActiveCollapsed/ActiveExpanded/Complete/Partial |
| Actions | `ActionRow` State=Unchecked/Active/Ready/Overdue/Checked + `Checkbox` |
| Reset | `Button` Hierarchy=Quiet, State=Default/Hover/Pressed/Focus |
| Infeasible | `InfeasibleNotice` + `Button` Primary/Quiet |
| Details | Page composition; type tokens |

## Exports

- `plan-mobile-before-start.svg` / `.png`
- `plan-mobile-in-progress.svg` / `.png`
- `plan-mobile-behind-schedule.svg` / `.png`
- `plan-mobile-complete.svg` / `.png`
- `plan-mobile-infeasible.svg` / `.png`
- `plan-tablet-before-start.svg` / `.png`
- `plan-tablet-in-progress.svg` / `.png`
- `plan-tablet-infeasible.svg` / `.png`
- `plan-desktop-in-progress.svg` / `.png`
- `plan-desktop-behind-schedule.svg` / `.png`
- `plan-desktop-complete.svg` / `.png`

All files are in [`exports/`](exports/).
