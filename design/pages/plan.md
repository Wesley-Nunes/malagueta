# Plan Page — `/meals/[slug]/plan?serve=HH:MM`

## Purpose

The plan page is the execution surface. It answers three questions in glance order:

1. **Now** — what do I do at this moment?
2. **Timeline** — what is happening across resources, and where am I in time?
3. **Steps** — what comes next, and what exactly does the active step contain?

It is functional, not editorial. The meal page decides what to cook; this page runs it.

- **Route:** `/meals/[slug]/plan?serve=HH:MM`
- **Penpot page:** `Plan`
- **States:** before start, in progress (including check doneness), behind schedule, complete, infeasible.
- **Primary interaction:** complete actions. Every other control is secondary.

## Frame matrix

| Breakpoint | Frame | Size | State |
| --- | --- | --- | --- |
| Mobile | `Plan / Mobile / Before start` | 390×844 | Waiting for the first action |
| Mobile | `Plan / Mobile / In progress` | 390×844 | Active action, on time, one estimated action |
| Mobile | `Plan / Mobile / Check doneness` | 390×844 | Estimated action past its planned end |
| Mobile | `Plan / Mobile / Behind schedule` | 390×844 | Fixed action, 2 min overdue |
| Mobile | `Plan / Mobile / Complete` | 390×844 | All actions done |
| Mobile | `Plan / Mobile / Infeasible` | 390×844 | No feasible plan for 19:30 |
| Tablet | `Plan / Tablet / Before start` | 768×1024 | Waiting, full now panel in the rail |
| Tablet | `Plan / Tablet / In progress` | 768×1024 | Active action, rail with reset and details |
| Tablet | `Plan / Tablet / Infeasible` | 768×1024 | Conflict notice, no timeline |
| Desktop | `Plan / Desktop / In progress` | 1440×900 | Two-column workspace, reset in the header |
| Desktop | `Plan / Desktop / Behind schedule` | 1440×900 | Overdue styling across panel, timeline, steps |
| Desktop | `Plan / Desktop / Complete` | 1440×900 | Completion summary in the rail |

Mobile is the reference for every state. Tablet covers the waiting and conflict compositions in the wider layout. Desktop covers the execution and completion compositions. The two desktop states without a frame (before start, infeasible) reuse the tablet composition with the desktop column widths defined below; no new component or visual decision is introduced.

The `Check doneness` frame is only on mobile: the compact panel is the only surface where the criterion has to be added as a third line. The full panel already has an instruction slot for it, so tablet and desktop render the same state inside the existing composition.

## Layout

### Shared shell

- `Topbar` 64px, full width, `color.bg.app`, 1px bottom border `color.border.subtle`.
- Left: `Wordmark`, linked to the meal page.
- Right: `Serve 19:30`, 13px, `color.text.primary`.
- Page background `color.bg.app` (`#FCF5E1`).
- No tabs, icons, theme control, or secondary navigation.

### Mobile — 390px

- Page gutter 16px, content width 358px.
- The compact now panel is sticky at y=64, directly below the topbar, 390 wide. Page content scrolls beneath it. Height is content-driven: 72px in Waiting and Complete, 76px in Active and Overdue, 98px for an active estimated action (timer row plus criterion), and 92px in Check doneness (no timer row, criterion only). The panel keeps its position and the content below starts after its real height.
- Content order and positions from the top of the page (In progress reference, panel 98px):
  - Eyebrow `PLAN` at y=174; `PlanStatus` pill immediately to its right at y=168.
  - Meal name at y=200, `type.h1`, uppercase.
  - Meta at y=248, `type.body.sm`, secondary: `Serve 19:30 · 4 servings · 4 steps`.
  - Timeline card at y=294, 358×204.
  - `STEPS` label at y=522.
  - Step rows from y=548, 358 wide, 8px apart.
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

Bars carry no text, with one exception: an estimated action's bar carries a `~` mark inside its right end. The mark is hidden by default and shown only on estimated bars: `color.text.secondary` (`#71685D`) on Upcoming, and `color.text.on-accent` (`#FDFAF3`) on Active, Complete, and Overdue. It is part of the bar's accessible name, never a separate focus stop. It tells the cook that the bar's width is a plan, not a promise; the criterion in the step and panel explains what to look for.

Their accessible name is `{action name}, {start}–{end}, {resource}, {state}`, with `about` prefixed to the duration for an estimated bar.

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
  - 276px reference when the description wraps to three lines and one estimated action row is open (tablet).
  - 214px reference when the description is hidden and one estimated action row is expanded (mobile In progress and Check doneness frames).
  - 228px reference when it wraps to one line (desktop).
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
| Active expanded, estimated | `1 of 2 done · About 8 min left` (or `1 of 2 done · Check doneness` once past the planned end) | `Hide` | Description + action rows, criterion visible |
| Complete | `Done · 18 min` | `Details` | Hidden |
| Partial | `2 of 3 done` | `Details` | Hidden; not rendered in 0.1.0 |

The active step auto-expands on load and after an action is checked. Every other step starts collapsed. Expansion is manual and does not change the plan. Opening one step does not force others closed; on mobile, only one expanded step is kept open to protect the glance, and opening another collapses the previous one.

### Expanded step content

1. Header and meta.
2. Description prose in 16/24 secondary. Lorem ipsum is allowed here only.
3. Action rows, 8px apart. A fixed action is 40px high; an estimated action grows with its criterion line (80px in the reference when the criterion wraps to two lines).

Action row anatomy: checkbox 24×24 at the left; action name 13/500; meta 13/400 right-aligned (resource and duration, or the live state). Row padding 8px. The checkbox hit target is at least 44×44 even though the box is 24×24.

#### Fixed and estimated actions

Every action declares whether its duration is **fixed** or **estimated** (see the recipe schema terms in [`docs/GLOSSARY.md`](../../docs/GLOSSARY.md)). The distinction is carried by the text, never by colour or a new icon.

- A fixed action shows the exact duration: `Oven · 8 min`, `Now · 8 min left`, `Done · 14 min`.
- An estimated action shows an approximate duration with `About`, and adds a criterion line: `About 8 min`, `Now · About 8 min left`.
- The criterion sits on its own line rather than inline after the duration. Inline criteria produce ragged meta columns and long single lines; the separate line keeps the checkbox, name, and meta aligned and lets the criterion wrap.
- The criterion line sits under the name, 32px from the row's left edge (aligned with the action name), 13/400 `color.text.secondary`, full row width, and wraps freely. It reads as a sentence: `Until the flesh flakes and the centre is just done`.
- The criterion is always visible while the action is unchecked; it is not a tooltip or a disclosure. The row grows to fit it, and the step reflows below.
- An estimated action never shows an overtime counter. `About` plus the criterion is the whole contract; the cook decides when it is done.

#### Estimated rows past their planned end

When an estimated action passes its planned end and is still unchecked, the row becomes **Check doneness**: the action keeps its checkbox and name, the meta becomes `Check doneness`, and the criterion stays visible. The row never swaps the action name for a state label, so the checkbox label still says which action is being tested.

This state never reads as overdue: no `Overdue` word, no urgent colour on the name, and it does not raise the plan to Behind schedule by itself. The next action waits until the estimated action is checked.

| Action row state | Checkbox | Name | Meta | Criterion |
| --- | --- | --- | --- | --- |
| Unchecked | Unchecked, default | `color.text.primary` | `Oven · 8 min` secondary | Hidden (fixed) |
| Active | Unchecked, default | `color.attention.urgent` | `Now · 8 min left` secondary | Hidden (fixed) |
| Ready | Unchecked, hover/focus affordance | primary | `Ready · 8 min` | Hidden (fixed) |
| Overdue | Unchecked | `color.attention.urgent` | `Overdue · 2 min` | Hidden (fixed only) |
| Checked | Checked, tangerine fill | secondary | `Done · 14 min` secondary | Hidden |
| Estimated, unchecked | Unchecked | `color.text.primary` | `About 8 min` secondary | Visible |
| Estimated, active | Unchecked | `color.attention.urgent` | `Now · About 8 min left` | Visible |
| Check doneness | Unchecked | `color.text.primary` | `Check doneness` secondary | Visible, plus the row is the promoted action |

Duration changes only the meta text and whether the criterion line is present; it never changes the checkbox, name, or meta column. Estimated rows are listed separately because they have a criterion, not a different layout.

The reference active step is `02 Bake the fish`: `1 of 2 done · About 8 min left`, with one checked fixed action `Season the fish · Done · 14 min` and one active estimated action `Baste the fish · Now · About 8 min left · Until the flesh flakes and the centre is just done`. A checked action stays visible while the step is expanded; it is not removed.

#### Readability

- Fixed and estimated rows share the checkbox x, the name x, and the meta's right edge. Only the row height changes; the criterion opens below the name and does not push the meta or the checkbox.
- The criterion wraps within the row's text column and is never truncated. A two-line criterion grows the row; the step and the list below reflow, and nothing overlaps.
- Estimated state is carried by the words `About`, the criterion, and the `~` mark (see [Bar states](#bar-states)); no new accent colour or icon is introduced.
- A reviewer can verify alignment on `Plan / Mobile / In progress`: the checkbox column, the action-name column, and the meta's right edge line up across the checked fixed row and the estimated row.

### Completion

- Checking an action updates the count, the step meta, the timeline bar when the action finishes, and the now panel.
- Checking the last action in the active step marks the step Complete and promotes the next incomplete step.
- Checking the last action in the plan switches the page to Complete.
- An action cannot be unchecked after the plan is complete; the reset action is the way back.
- There is no drag, reorder, or time editing on this page. The plan is a contract produced by the scheduler.

## Now panel

The now panel is the glance layer. It has two modes and five states.

### Modes

| Mode | Used at | Size | Behavior |
| --- | --- | --- | --- |
| Compact | Mobile | 390 wide, 72–98 high | Sticky below the topbar; one line of context, one line of action; an estimated action adds the criterion line |
| Full | Tablet, desktop | 280 or 360 wide | Sticky rail; context, instruction, upcoming list |

The panel always has a surface fill, 1px subtle border, radius 8, and the single soft shadow (`0 8 24`, 10% mocha). It is the only shadowed element on the page.

### States

| State | Eyebrow | Timer / time | Title | Meta | Upcoming |
| --- | --- | --- | --- | --- | --- |
| Waiting | `NEXT AT 18:00` (compact) / `NEXT` (full) | `in 12 min` (compact only) | `Preheat the oven` | `Oven · 10 min` | The two actions after the waiting action |
| Active | `NOW` | `8:00` | `Baste the fish` | `8 min left · Oven`; the criterion replaces the instruction when the action is estimated | The next three actions |
| Overdue | `OVERDUE BY 2 MIN` (compact) / `OVERDUE` (full) | `+2:00` | `Baste the fish` | `Overdue by 2 min · Oven` | The next three actions |
| Check doneness | `CHECK DONENESS` | Hidden | `Baste the fish` | `Check doneness · Oven`; the criterion is the instruction | The next three actions |
| Complete | `COMPLETE` (compact) / `SUMMARY` (full) | `19:30` | `Meal complete` | `Served at 19:30 · 3 components · 4 steps` | Replaced by the completion note |

- **Timer format:** remaining time is `M:SS` (`8:00`); the waiting countdown is `in N min`; overtime is `+M:SS` (`+2:00`). The countdown and the compact time are 16/500 primary; the full panel shows 28/500 primary for Active and Overdue and the serve time for Complete. The full waiting panel has no countdown: the `PlanStatus` pill beside `PLAN` already states when the plan starts.
- **Instruction:** the full Active and Overdue panels show one short instruction (16/24 secondary). It is the "look" cue for the current action; for an estimated action the instruction *is* the criterion. Check doneness uses the same slot for the criterion. Lorem ipsum is allowed here only.
- **Check doneness:** the panel promotes the estimated action once its planned end has passed. It shows no timer and no overtime count: the criterion is the instruction, and the cook decides when the action is done. The compact panel grows to 92px (it has no timer row; an active estimated action with a timer is 98px) so the criterion sits as a third line; the full panel uses its existing instruction slot. The title stays the action name, so the panel still says what is being checked. The status stays `In progress`; this state never becomes Overdue or Behind schedule by itself.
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
- Compact copy: `NOW`, `8:00`, `Baste the fish`, criterion `Until the flesh flakes and the centre is just done` as the third line, `Open`. Because the promoted action is estimated and carries the timer row, the compact panel is 98px.
- Full copy: `NOW`, `In progress`, `Baste the fish`, timer `8:00`, meta `8 min left · Oven`, instruction `Until the flesh flakes and the centre is just done` (the criterion for an estimated action), then `UPCOMING` with `19:02 Turn the potatoes 10 min`, `19:22 Rest the fish 5 min`, `19:30 Serve —`.
- Timeline: complete bars mocha, the promoted action bar tangerine, upcoming bars mocha 200. Now line at 18:52.
- The reference includes one estimated action so both action treatments are visible on one frame: `02 Bake the fish` ActiveExpanded with `1 of 2 done · About 8 min left`, one checked fixed action `Season the fish · Done · 14 min`, and one active estimated action `Baste the fish · Now · About 8 min left · Until the flesh flakes and the centre is just done`. The estimated lane bar carries the `~` mark. Steps `03` and `04` are Collapsed.

### Check doneness

- The promoted action is estimated and past its planned end, still unchecked. The plan is not overdue: there is no `Overdue` copy, no urgent name colour, and the status stays `In progress`.
- Compact copy: eyebrow `CHECK DONENESS`, no timer, title `Baste the fish`, meta `Check doneness`, criterion `Until the flesh flakes and the centre is just done` as the third line. The panel is 92px so the criterion is never clipped; the steps start below its real height.
- Full copy: eyebrow `CHECK DONENESS`, `In progress` pill, title `Baste the fish`, meta `Check doneness · Oven`, criterion in the instruction slot, then `UPCOMING` with the next three actions.
- Step: `02 Bake the fish` ActiveExpanded, meta `1 of 2 done · Check doneness`, description hidden to protect the glance, one checked action and one `Check doneness` row. The row keeps the checkbox and the action name, shows `Check doneness` in the meta and the criterion below; it never shows an overtime counter.
- Timeline: the estimated bar is still Active (tangerine) with the `~` mark; the now line has passed the bar's right edge. The bar is not repainted Overdue.
- Checking `Check doneness` completes the action, ends the estimated bar at the check time, and promotes the next action exactly as in In progress.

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
- Focus is a 2px Tangerine 500 ring. The compact panel is opaque; it is 72–98px tall depending on its content. The step list scrolls beneath it, and a focused control is scrolled to 16px below the panel's real height, never underneath it.
- Status and overdue state always pair color with a text label.
- The mobile timeline is horizontally scrollable with keyboard and touch; the lane labels stay visible.
- The reset confirmation is keyboard accessible; focus returns to the reset button on cancel.

## Implementation mapping

| UI region | Component |
| --- | --- |
| Topbar | `Topbar` Context=Plan + `Wordmark` |
| Page status | `PlanStatus` State=BeforeStart/InProgress/BehindSchedule/Complete |
| Mobile now panel | `NowPanel` Mode=Compact, State=Waiting/Active/Overdue/CheckDoneness/Complete |
| Rail now panel | `NowPanel` Mode=Full, State=Waiting/Active/Overdue/CheckDoneness/Complete |
| Current action | `NowAction` State=Active/Ready/Overdue/CheckDoneness |
| Upcoming rows | `NextAction` |
| Timeline card | Page composition; `TimelineLane`, `TimelineBar`, `NowLine` |
| Timeline lanes | `TimelineLane` State=Idle/Active/Complete |
| Timeline bars | `TimelineBar` State=Upcoming/Active/Complete/Overdue; estimated bars show the `~` mark |
| Now line | `NowLine` |
| Steps | `StepRow` State=Collapsed/Expanded/ActiveCollapsed/ActiveExpanded/Complete/Partial |
| Actions | `ActionRow` State=Unchecked/Active/Ready/Overdue/CheckDoneness/Checked + `Checkbox` |
| Reset | `Button` Hierarchy=Quiet, State=Default/Hover/Pressed/Focus |
| Infeasible | `InfeasibleNotice` + `Button` Primary/Quiet |
| Details | Page composition; type tokens |

## Exports

- `plan-mobile-before-start.png`
- `plan-mobile-in-progress.png`
- `plan-mobile-check-doneness.png`
- `plan-mobile-behind-schedule.png`
- `plan-mobile-complete.png`
- `plan-mobile-infeasible.png`
- `plan-tablet-before-start.png`
- `plan-tablet-in-progress.png`
- `plan-tablet-infeasible.png`
- `plan-desktop-in-progress.png`
- `plan-desktop-behind-schedule.png`
- `plan-desktop-complete.png`

All files are in [`exports/`](exports/).
