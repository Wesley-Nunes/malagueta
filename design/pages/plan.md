# Plan Page — `/meals/[slug]/plan?serve=HH:MM`

## Purpose

The plan page is the execution surface. It answers three questions in glance order:

1. **Now** — what do I do at this moment?
2. **Timeline** — which step runs when, and where am I in time?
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
| Mobile | `Plan / Mobile / In progress` | 390×844 | Active action, on time, two estimated actions |
| Mobile | `Plan / Mobile / Check doneness` | 390×844 | Estimated action past its planned end |
| Mobile | `Plan / Mobile / Behind schedule` | 390×844 | Fixed action, 2 min overdue |
| Mobile | `Plan / Mobile / Complete` | 390×844 | All actions done |
| Mobile | `Plan / Mobile / Infeasible` | 390×844 | No feasible plan for 19:00 |
| Tablet | `Plan / Tablet / Before start` | 768×1024 | Waiting, full now panel in the rail |
| Tablet | `Plan / Tablet / In progress` | 768×1024 | Active action, rail with reset and details |
| Tablet | `Plan / Tablet / Infeasible` | 768×1024 | Conflict notice, no timeline |
| Desktop | `Plan / Desktop / In progress` | 1440×900 | Two-column workspace, reset in the header |
| Desktop | `Plan / Desktop / Behind schedule` | 1440×900 | Overdue styling across panel, timeline, steps |
| Desktop | `Plan / Desktop / Complete` | 1440×900 | Completion summary in the rail |

Mobile is the reference for every state. Tablet covers the waiting and conflict compositions in the wider layout. Desktop covers the execution and completion compositions. The two desktop states without a frame (before start, infeasible) reuse the tablet composition with the desktop column widths defined below; no new component or visual decision is introduced.

The `Check doneness` frame is only on mobile: the compact panel is the only surface where the criterion has to be added as a third line. The full panel already has an instruction slot for it, so tablet and desktop render the same state inside the existing composition.

### Reference meal

Every execution frame is drawn from the committed recipe `content/recipes/oven-baked-fish-steaks-with-vegetables.json` at a **19:30 serve, 4 servings**: 3 components, 5 steps, 11 actions, window **18:30–20:00**. The meal name in the frames is `Oven-Baked Fish`; step and action names are the authored ones. The infeasible frame is the exception: it requests a 19:00 serve to produce a real conflict.

| Presentation | Step | Actions | Span | Step meta |
| --- | --- | --- | --- | --- |
| 01 | Prepare and Season the Fish | Pat the fish dry, Season the fish, Marinate the fish | 18:37–18:55 | `3 actions · 18 min` |
| 02 | Preheat the Oven | Preheat the oven | 18:39–18:59 | `1 action · 20 min` |
| 03 | Prepare the Vegetables | Arrange the vegetables, Season the vegetables | 18:47–18:55 | `2 actions · 8 min` |
| 04 | Assemble the Dish | Arrange the fish over the vegetables, Finish assembling the dish | 18:55–18:59 | `2 actions · 4 min` |
| 05 | Bake the Fish | Bake covered, Check the fish, Finish baking if necessary | 18:59–19:30 | `3 actions · 31 min` |

Presentation order is the order of each step's first action start. The visible numbers `01`–`05` are this presentation order; the authored step identity stays internal (the recipe authors `Prepare the Vegetables` before `Preheat the Oven`, and the plan shows preheat second because it starts earlier).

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
  - Meal name at y=200, `type.h1`, uppercase; it wraps rather than truncates, and the meta follows 16px below its last line (`Oven-Baked Fish` is one line in the reference).
  - Meta at y=248, `type.body.sm`, secondary: `Serve 19:30 · 4 servings · 5 steps`.
  - Timeline card at y=294, 358×308 (five step rows).
  - `STEPS` label at y=626.
  - Step rows from y=652, 358 wide, 8px apart.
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
  - Timeline card at y=204, 416×308 (five step rows).
  - `STEPS` label at y=536.
  - Step rows from y=562, 416 wide, 8px apart.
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
  - Timeline card at y=224, 872×308 (five step rows).
  - `STEPS` label at y=556.
  - Step rows from y=582, 872 wide, 8px apart.
- Right rail:
  - `NowPanel` `Mode=Full` at y=224, 360 wide.
  - Divider, `PLAN DETAILS` label, four key/value rows.
  - The rail sticks 24px below the topbar when the page scrolls.
- No sticky action bar anywhere.

## Plan status

`PlanStatus` is a pill with one 6px dot and a text label. It appears next to the `PLAN` eyebrow at every breakpoint, and never inside the now panel on tablet/desktop (the panel has its own eyebrow).

| State | Label | Dot | Notes |
| --- | --- | --- | --- |
| Before start | `Starts 18:37` | `color.text.secondary` | Static until the first action starts |
| In progress | `In progress` | `color.decorative.positive` | Green is positive/decorative only |
| Behind schedule | `Behind schedule` | `color.attention.urgent` | Always paired with the overdue copy |
| Complete | `Complete` | `color.decorative.positive` | Text uses `color.text.primary` |

The infeasible state has no status pill: there is no plan to describe.

## Timeline

The timeline is a read-only Gantt view of the plan's steps. It answers "which step is running when", not "what should I tap". Actions are completed in the step list, not by clicking bars.

### Card

- Surface `color.bg.surface`, 1px `color.border.subtle` border, radius 8, no shadow.
- Header 40px: `TIMELINE` eyebrow at 16px inset; the window range `18:30–20:00` in `type.body.sm` at x=140, above the action track; `Jump to now` right-aligned at 16px inset on mobile when the track overflows.
- The card's content has 12px left and right insets. The 128px step label column is sticky at the left; the track scrolls beneath it.
- Height is content-driven: header 40 + tick row 18 + 6 + rows + 12 bottom inset. The five reference rows (232px) give 308px.

### Rows

- One row per **step** that has at least one action in the window. No resource rows and no component rows.
- Rows are ordered by the step's first action start; the step list below the timeline uses the same order.
- Row anatomy: a 128px sticky label column holding the step name, then the track. The label uses `type.label.sm` (13/500) and `timeline.row.label` (primary), left-aligned and vertically centered, wrapping inside 120px (the 128px column less the 8px gap). The row is 40px; a label that needs a third line grows the row instead of truncating.
- The label column is opaque (`timeline.row.label-bg`, the card surface), so bars pass beneath it when the track scrolls.
- Row state follows the step: Idle and Active keep the label primary, Complete sets it secondary (`timeline.row.label-complete`). Rows carry no decorative background, border, or icon.
- Bar band: 28px high, vertically centered in the 40px row. Bars are positioned by absolute clock time: `x = labelWidth + (start − windowStart) × pxPerMin`; `width = durationMin × pxPerMin`, with a 2px floor and no artificial minimum that would overlap the next action. A one-minute action is a 4px sliver on mobile and a 3px sliver on tablet; its accessible name and the step meta carry the exact time.
- Actions inside one step are adjacent and touch exactly; they never overlap. An overlap inside a row is a scheduling bug, not a visual state.
- The timeline's visible labels carry no resource words. The row label is the step name; resources appear only in the detail copy below and in the bars' accessible names.

### Window and scale

The window starts at the first action start rounded down to the previous 30 minutes, and ends at the serve time plus 30 minutes, rounded up to the next 30-minute mark. For the reference plan: first action 18:37, serve 19:30, window 18:30–20:00 (90 minutes).

| Breakpoint | Scale | Track width (90 min) | Track viewport | Behavior |
| --- | --- | --- | --- | --- |
| Mobile | 4 px/min (fixed) | 360px | 206px after the 128px label column | Scrolls 154px horizontally |
| Tablet | 264 ÷ 90 ≈ 2.9 px/min (computed) | 264px | 264px | Fits |
| Desktop | 720 ÷ 90 = 8 px/min (computed) | 720px | 720px | Fits |

- Mobile uses a fixed 4 px/min scale so bars keep a consistent size while the track scrolls.
- Tablet and desktop scale the track to the viewport, `pxPerMin = track viewport ÷ window minutes`, so the reference window fits without scrolling. The scale has a 2 px/min floor; below it the track scrolls horizontally and `Jump to now` appears, exactly as on mobile.
- A tick row sits at the top of the scroll viewport, above the first step row. Labels are 13/400 `timeline.label.text` in an 18px line box at y=40, and the rows start at y=64. A 30-minute tick sits at every 30 minutes; the first is left-aligned to the track start, the last right-aligned to the track end, and intermediate ticks are centred on their time.
- Rows are 40px high, 8px apart.

### Bar states

| State | Fill | Meaning |
| --- | --- | --- |
| Upcoming | `color.timeline.bar.upcoming` (`#D4CDBB`) | Not started |
| Active | `color.timeline.bar.active` (`#D64B30`) | Started and not yet complete, whether or not the now panel promotes it |
| Complete | `color.timeline.bar.complete` (`#857C70`) | Checked complete |
| Overdue | `color.timeline.bar.overdue` (`#B8422A`) | Fixed action past its planned end and unchecked |

An estimated action never becomes Overdue: past its planned end and unchecked it stays Active, and its row and the now panel show Check doneness. A not-yet-started action whose planned window has passed stays Upcoming; it is blocked behind the current action, not late on its own.

Bars carry no text, with one exception: an estimated action's bar carries a `~` mark inside its right end. The mark is hidden by default and shown only on estimated bars: `timeline.estimate.mark-muted` (`#71685D`) on Upcoming, and `timeline.estimate.mark` (`#FDFAF3`) on Active, Complete, and Overdue. The mark is omitted when the bar is narrower than 12px (the one- and two-minute slivers), while `About` remains in the accessible name. It is part of the bar's accessible name, never a separate focus stop, and it does not change the bar's width or position. It tells the cook that the bar's width is a plan, not a promise; the criterion in the step and panel explains what to look for.

Their accessible name is `{action name}, {start}–{end}, {resource(s)}, {state}`. An estimated bar prefixes `About` to the time range (`About 18:47–18:52`). Resources use the interface words from [Detail copy](#detail-copy) — `Hands-on`, `Oven`, `Burner`, `Bowl`, joined with ` + ` — and an action with no resource reads `Waiting`.

### Now line

- 2px vertical line using the `NowLine` component tokens `nowline.width` and `nowline.color` (`{color.attention.now}`, `#D64B30`), spanning the bar bands of every row: from the top of the first row's bar to the bottom of the last row's bar. Five 40px rows 8px apart give 220px in the reference.
- Positioned at `labelWidth + (now − windowStart) × pxPerMin`. It stays inside the track, so it never crosses a step label.
- Visible in In progress, Behind schedule, and Complete. Hidden in Before start because no action has started; the panel carries the countdown.
- In Complete the line sits at the serve time.
- The line is decorative; the now panel carries the textual time.

### Jump to now

- Text link `Jump to now`, 13/500, `color.text.primary`, at the card header's right edge.
- Shown only when the track overflows the viewport and there is a now line to reach. In 0.1.0 that means mobile In progress, Check doneness, and Behind schedule.
- Hidden when the track fits the viewport (the reference window fits on tablet and desktop), in Before start (no now line), and in Complete (the plan is over; the line is at the serve time and no action is needed).
- Clicking scrolls the track so the now line sits at 40% of the visible track width, measured after the sticky label, clamped to the scroll range. With reduced motion, jump without animation.

### Empty and dense timelines

- A step with no actions in the window does not get a row.
- If more than five rows would be needed, the rows region scrolls vertically inside a 232px viewport (five 40px rows and their gaps), with the same 12px inset; the card header and the tick row stay fixed. The 0.1.0 reference has five rows and does not scroll vertically.
- If a plan's window exceeds two hours, the scale shrinks toward its 2 px/min floor to keep fitting; below the floor the track scrolls horizontally and the header range updates to the real start and end.

### Concurrent actions inside one step — known limitation

The recipe schema allows several actions in one step, including ones that run at the same time. 0.1.0's timeline assumes at most one action at a time per step: a step row has a single 28px bar band, so two concurrently active actions in one step would draw two overlapping bars. The step list and the now panel share the assumption while this limitation stands. Revisit the row when a recipe needs concurrent actions inside a step.

## Steps

The step list is the only place where actions are completed.

### Step row

- 358px mobile, 416px tablet, 872px desktop.
- Surface `color.bg.surface`, 1px `color.border.subtle`, radius 8, no shadow.
- Padding 16px. Collapsed height 78px. Expanded height is content-driven:
  - 254px on mobile In progress and Check doneness when two estimated action rows are open (80px each, criteria wrapping to two lines).
  - 250px on desktop In progress when two estimated action rows are open (62px each).
  - 158px on desktop Behind schedule with one fixed overdue row (40px); 126px on mobile Behind schedule with the fixed overdue row (40px).
  - The row grows with its action rows; it never clips. The recipe schema has no step description, so expanded steps show only recipe-provided action data.
- ActiveExpanded row border is 2px `color.attention.now` (`#D64B30`). All other rows, including ActiveCollapsed, use the 1px subtle border.
- Header: step number `01` in 11/500 secondary; title 16/500 primary; disclosure `Details` / `Hide` in 13/400 secondary, right-aligned.
- Meta line 13/400 secondary, 8px below the title.

### Step states

| State | Meta | Disclosure | Rows |
| --- | --- | --- | --- |
| Collapsed | `3 actions · 18 min` (`1 action · 20 min` for one) | `Details` | Hidden |
| Active collapsed | `1 of 3 done · 6 min left` | `Details` | Hidden |
| Active expanded | `1 of 3 done · 6 min left` | `Hide` | Action rows |
| Active expanded, estimated | `0 of 2 done · About 6 min left` (or `0 of 2 done · Check doneness` once past the planned end) | `Hide` | Action rows, criterion visible |
| Active expanded, overdue | `0 of 1 done · 2 min overdue` | `Hide` | Action row, urgent meta |
| Complete | `Done · 18 min` | `Details` | Hidden |
| Partial | `2 of 3 done` | `Details` | Hidden; not rendered in 0.1.0 |

Step meta counts and durations are the real ones: `1 action` is singular, and the duration is the sum of the step's actions as planned. The active step is the promoted action's step. A step whose actions are still running but which does not hold the promoted action keeps its collapsed meta and has no active border; its bars stay Active in the timeline.

**Promotion rule.** Among actions that have started and are unchecked, the now panel promotes the one with the earliest planned end; ties go to the earliest start, then the authored order. Before the first start it promotes the first action. The rule uses planned ends, so an estimated action that has passed its end stays promoted as Check doneness until it is checked. The timeline may show several Active bars; only one action is promoted.

The active step auto-expands on load and after an action is checked. Every other step starts collapsed. Expansion is manual and does not change the plan. Opening one step does not force others closed; on mobile, only one expanded step is kept open to protect the glance, and opening another collapses the previous one. A step whose actions are still running but which does not hold the promoted action reads ActiveCollapsed and can be focused to inspect its running actions and remaining times. A step the cook is working in stays open while incomplete, even when promotion moves to another concurrent step; it collapses once complete.

### Expanded step content

1. Header and meta.
2. Action rows, 8px apart. A fixed action is 40px high; an estimated action grows with its criterion line (62px when the criterion is one line, 80px when it wraps to two lines). There is no step description: the recipe schema provides none, and the page shows only recipe data.

Action row anatomy: checkbox 24×24 at the left; action name 13/500; meta 13/400 right-aligned (resource word and duration, or the live state). Row padding 8px. The checkbox hit target is at least 44×44 even though the box is 24×24.

#### Fixed and estimated actions

Every action declares whether its duration is **fixed** or **estimated** (see the recipe schema terms in [`docs/GLOSSARY.md`](../../docs/GLOSSARY.md)). The distinction is carried by the text, never by colour or a new icon.

- A fixed action shows the exact duration: `Oven · 20 min`, `Waiting · 15 min`, `Now · 10 min left`, `Done · 20 min`.
- An estimated action shows an approximate duration with `About`, and adds a criterion line: `Hands-on · About 5 min`, `Now · About 3 min left`.
- The resource word follows [Detail copy](#detail-copy): `Hands-on` for the cook, `Oven`, `Burner`, `Bowl` for equipment, joined with ` + ` for multiples, and `Waiting` when the action consumes no resource.
- The criterion sits on its own line rather than inline after the duration. Inline criteria produce ragged meta columns and long single lines; the separate line keeps the checkbox, name, and meta aligned and lets the criterion wrap.
- The criterion line sits under the name, aligned with the action name, 13/400 `color.text.secondary`, and fills the row's inner width; it wraps freely. It reads as a sentence: `All vegetables are distributed throughout the baking dish`.
- The criterion is always visible while the action is unchecked; it is not a tooltip or a disclosure. The row grows to fit it, and the step reflows below.
- An estimated action never shows an overtime counter. `About` plus the criterion is the whole contract; the cook decides when it is done.

#### Estimated rows past their planned end

When an estimated action passes its planned end and is still unchecked, the row becomes **Check doneness**: the action keeps its checkbox and name, the meta becomes `Check doneness`, and the criterion stays visible. The row never swaps the action name for a state label, so the checkbox label still says which action is being tested.

This state never reads as overdue: no `Overdue` word, no urgent colour on the name, and it does not raise the plan to Behind schedule by itself. The next action waits until the estimated action is checked.

| Action row state | Checkbox | Name | Meta | Criterion |
| --- | --- | --- | --- | --- |
| Unchecked | Unchecked, default | `color.text.primary` | `Oven · 20 min` secondary | Hidden (fixed) |
| Active | Unchecked, default | `color.attention.urgent` | `Now · 10 min left` secondary | Hidden (fixed) |
| Ready | Unchecked, hover/focus affordance | primary | `Ready · 20 min` | Hidden (fixed) |
| Overdue | Unchecked | `color.attention.urgent` | `Overdue · 2 min` | Hidden (fixed only) |
| Checked | Checked, tangerine fill | secondary | `Done · 20 min` secondary | Hidden |
| Estimated, unchecked | Unchecked | `color.text.primary` | `Hands-on · About 5 min` secondary | Visible |
| Estimated, active | Unchecked | `color.attention.urgent` | `Now · About 3 min left` | Visible |
| Check doneness | Unchecked | `color.text.primary` | `Check doneness` secondary | Visible; the row is the promoted action |

Duration changes only the meta text and whether the criterion line is present; it never changes the checkbox, name, or meta column. Estimated rows are listed separately because they have a criterion, not a different layout.

The reference active step is `03 Prepare the Vegetables` at 18:49: `0 of 2 done · About 6 min left`, with the active estimated action `Arrange the vegetables · Now · About 3 min left · All vegetables are distributed throughout the baking dish` and the unchecked action `Season the vegetables · Hands-on + Bowl · About 3 min`. A checked action stays visible while the step is expanded; it is not removed.

The reference action that consumes no resource is `Marinate the fish` in step `01`: `Waiting · 15 min` while unchecked, `Now · 15 min left` once it is the promoted action, and `Done · 15 min` when checked.

#### Readability

- Fixed and estimated rows share the checkbox x, the name x, and the meta's right edge. Only the row height changes; the criterion opens below the name and does not push the meta or the checkbox.
- The criterion wraps within the row's text column and is never truncated. A two-line criterion grows the row; the step and the list below reflow, and nothing overlaps.
- Estimated state is carried by the words `About`, the criterion, and the `~` mark (see [Bar states](#bar-states)); no new accent colour or icon is introduced.
- A reviewer can verify alignment on `Plan / Tablet / In progress`: both action rows of `03` share the checkbox column, the action-name column, and the meta's right edge, and the criterion wraps below the name without moving the meta.

### Completion

- Checking an action updates the count, the step meta, the timeline bar when the action finishes, and the now panel.
- Checking the last action in the active step marks the step Complete and promotes the next incomplete step.
- Checking the last action in the plan switches the page to Complete.
- An action cannot be unchecked after the plan is complete; the reset action is the way back.
- There is no drag, reorder, or time editing on this page. The plan is a contract produced by the scheduler.

## Detail copy

Resource words are interface copy, not domain terms. One vocabulary is used in the step list, the now panel, and the timeline's accessible names; the timeline's visible labels stay step names.

| Domain resource | Interface word |
| --- | --- |
| `cook` | `Hands-on` |
| `oven` | `Oven` |
| `burner` | `Burner` |
| `bowl` | `Bowl` |

- Multiple resources join with ` + ` in the action's declared order, with the cook first: `Hands-on + Bowl`.
- An action with no resource reads `Waiting`: `Waiting · 15 min` while unchecked, `Overdue by 2 min · Waiting` in an overdue panel. The reference action is `Marinate the fish` in step `01`; no 0.1.0 frame expands that step while it is unchecked, so `Waiting` is defined by this rule rather than shown in an export.
- `Hands-on` is always hyphenated and capitalised; the equipment words are capitalised common nouns.
- A live state word replaces the resource in an action row once the action is active, ready, overdue, or checked: `Now · About 3 min left`, `Ready · 20 min`, `Overdue · 2 min`, `Done · 20 min`. The resource word returns only when the action is unchecked and not live. The now panel keeps the resource while the action is live (see [Now panel](#now-panel)).
- The step outline on the meal page uses the same words in its resource/duration meta; that page's frames are re-exported with its own ticket.
- Counts are written in full: `3 components`, `5 steps`, `11 actions`, `4 servings`.

## Now panel

The now panel is the glance layer. In Penpot it is one component with `Mode=Compact/Full` and `State=Waiting/Active/CheckDoneness/Multiple/Complete`; the page presents five states below, with Overdue reusing `State=Active` copy.

### Modes

| Mode | Used at | Size | Behavior |
| --- | --- | --- | --- |
| Compact | Mobile | 390 wide, 72–98 high | Sticky below the topbar; one line of context, one line of action; an estimated action adds the criterion line |
| Full | Tablet, desktop | 280 or 360 wide | Sticky rail; context, instruction, upcoming list |

The panel always has a surface fill, 1px subtle border, radius 8, and the single soft shadow (`0 8 24`, 10% mocha). It is the only shadowed element on the page.

### States

| State | Eyebrow | Timer / time | Title | Meta | Upcoming |
| --- | --- | --- | --- | --- | --- |
| Waiting | `NEXT AT 18:37` (compact) / `NEXT` (full) | `in 7 min` (compact only) | `Pat the fish dry` | `Hands-on · About 1 min` | The next three actions |
| Active | `NOW` | `3:00` | `Arrange the vegetables` | `About 3 min left · Hands-on + Bowl`; the criterion replaces the instruction when the action is estimated | The next three actions |
| Overdue | `OVERDUE BY 2 MIN` (compact) / `OVERDUE` (full) | `+2:00` | `Preheat the oven` | `Overdue by 2 min · Oven` | The next three actions |
| Check doneness | `CHECK DONENESS` | Hidden | `Arrange the vegetables` | `Check doneness · Hands-on + Bowl`; the criterion is the instruction | The next three actions |
| Complete | `COMPLETE` (compact) / `SUMMARY` (full) | `19:30` | `Meal complete` | `Served at 19:30 · 3 components · 5 steps` | Replaced by the completion note |

- **Timer format:** remaining time is `M:SS` (`3:00`); the waiting countdown is `in N min`; overtime is `+M:SS` (`+2:00`). The countdown and the compact time are 16/500 primary; the full panel shows 28/500 primary for Active and Overdue and the serve time for Complete. The full waiting panel has no countdown: the `PlanStatus` pill beside `PLAN` already states when the plan starts.
- **Overdue implementation:** the `NowPanel` component has no separate `Overdue` variant in Penpot; Overdue keeps the geometry of `State=Active` and overrides the eyebrow, timer, meta, and instruction copy.
- **Resource word:** the panel meta always names the resource after the state: `Hands-on · About 1 min`, `About 3 min left · Hands-on + Bowl`, `Overdue by 2 min · Oven`, `Check doneness · Hands-on + Bowl`. Unlike an action row, the panel keeps the resource while the action is live, because the panel names what is running; an action with no resource reads `Waiting`. The words follow [Detail copy](#detail-copy).
- **Instruction:** the full Active and Overdue panels show one short instruction (16/24 secondary). It is the "look" cue for the current action; for an estimated action the instruction *is* the criterion. Check doneness uses the same slot for the criterion. The copy comes from the recipe.
- **Check doneness:** the panel promotes the estimated action once its planned end has passed. It shows no timer and no overtime count: the criterion is the instruction, and the cook decides when the action is done. The compact panel grows to 92px (it has no timer row; an active estimated action with a timer is 98px) so the criterion sits as a third line; the full panel uses its existing instruction slot. The title stays the action name, so the panel still says what is being checked. The status stays `In progress`; this state never becomes Overdue or Behind schedule by itself.
- **Upcoming:** rows of clock time (13/500), action name (13/400), duration (13/400 secondary; estimated durations read `About X min`). The active action is not repeated in the list. A duration of `—` is used only for `Serve` and other zero-duration actions.
- **Compact action:** `Open` scrolls to and expands the matching step. On Complete, the action is `View meal` and navigates to `/meals/[slug]`.
- **Completion note (full):** `All actions are done. The timeline and steps stay available below.` in 13/400 secondary.
- **`Mode=Full, State=Multiple`** exists in `_components` for concurrent promoted actions. 0.1.0 promotes one action at a time; the other concurrent work is visible in the timeline. Do not render the Multiple layout on this page yet.

On mobile the compact panel is the only now surface; tapping `Open` is how the step list comes into view. On tablet and desktop the full panel sits in the rail and the steps remain visible in the left column.

## Plan details

The rail ends with a divider and `PLAN DETAILS`:

| Row | Example | Source |
| --- | --- | --- |
| Starts | `18:37` | First action start |
| Serve | `19:30` | Requested serve time |
| Duration | `53 min` | Serve minus start |
| Resources | `3` | Distinct resources used |

Rows are 26px apart. Labels and values are 13/400; labels secondary, values primary, right-aligned. There are no additional metadata rows in 0.1.0.

## State compositions

### Before start

- The now panel Waiting state is the hero: the first action, the page status pill with the start time, and the resource.
- Compact copy: eyebrow `NEXT AT 18:37`, timer `in 7 min`, title `Pat the fish dry`, action `Open`.
- Full copy: eyebrow `NEXT`, title `Pat the fish dry`, meta `Hands-on · About 1 min`, then `UPCOMING` with `18:38 Season the fish About 2 min`, `18:39 Preheat the oven 20 min`, `18:40 Marinate the fish 15 min`. The waiting action is not repeated in the upcoming list, and the panel carries no second countdown.
- All five timeline rows are drawn; every bar is Upcoming. The now line is hidden.
- All steps are collapsed with `N actions · X min`: `3 actions · 18 min`, `1 action · 20 min`, `2 actions · 8 min`, `2 actions · 4 min`, `3 actions · 31 min`.
- The compact waiting timer counts down in whole minutes. At `in 0 min`, the page switches to In progress without a reload.

### In progress

- One action is promoted. Its step is active and expanded.
- Compact copy: `NOW`, `3:00`, `Arrange the vegetables`, criterion `All vegetables are distributed throughout the baking dish` as the third line, `Open`. Because the promoted action is estimated and carries the timer row, the compact panel is 98px.
- Full copy: `NOW`, timer `3:00`, title `Arrange the vegetables`, meta `About 3 min left · Hands-on + Bowl`, instruction `All vegetables are distributed throughout the baking dish` (the criterion for an estimated action), then `UPCOMING` with `18:52 Season the vegetables About 3 min`, `18:55 Arrange the fish over the vegetables About 2 min`, `18:57 Finish assembling the dish About 2 min`.
- Timeline: rows 01 and 02 carry Complete and Active bars, row 03 the promoted estimated bar with the `~` mark, rows 04 and 05 Upcoming bars. Now line at 18:49.
- The promoted action is estimated so both action treatments are visible on one frame: `03 Prepare the Vegetables` ActiveExpanded with `0 of 2 done · About 6 min left`, one active estimated action `Arrange the vegetables · Now · About 3 min left · All vegetables are distributed throughout the baking dish`, and one unchecked action `Season the vegetables · Hands-on + Bowl · About 3 min`. Steps `04` and `05` are Collapsed.
- Concurrent work stays visible but unpromoted: step `01` is ActiveCollapsed with `2 of 3 done · 6 min left` (the fish is marinating, `Waiting`), step `02` is ActiveCollapsed with `0 of 1 done · 10 min left` (the oven is preheating), and their bars stay Active in the timeline.

### Check doneness

- The promoted action is estimated and past its planned end, still unchecked. The plan is not overdue: there is no `Overdue` copy, no urgent name colour, and the status stays `In progress`.
- Compact copy: eyebrow `CHECK DONENESS`, no timer, title `Arrange the vegetables`, criterion `All vegetables are distributed throughout the baking dish` as the third line. The panel is 92px so the criterion is never clipped; the steps start below its real height.
- Full copy: eyebrow `CHECK DONENESS`, `In progress` pill, title `Arrange the vegetables`, meta `Check doneness · Hands-on + Bowl`, criterion in the instruction slot, then `UPCOMING` with the next three planned actions, starting `Season the vegetables About 3 min`.
- Step: `03 Prepare the Vegetables` ActiveExpanded, meta `0 of 2 done · Check doneness`, one `Check doneness` row and one unchecked action row. The row keeps the checkbox and the action name, shows `Check doneness` in the meta and the criterion below; it never shows an overtime counter.
- Timeline: the estimated bar is still Active (tangerine) with the `~` mark; the now line at 18:56 has passed the bar's right edge (18:52). The bar is not repainted Overdue.
- Checking `Check doneness` marks the estimated bar Complete at its planned geometry and promotes the next action exactly as in In progress. The bar does not grow into the next action's slot; the now line stays past its planned end as the record that the action ran long.

### Behind schedule

- The same composition as In progress with overdue treatment. The state is decided by comparing the current action's planned end with the clock, not by a manual toggle.
- The promoted action is `Preheat the oven`, fixed, planned 18:39–18:59; at 19:01 it is 2 minutes overdue and still unchecked.
- Compact copy: `OVERDUE BY 2 MIN`, `+2:00`, `Preheat the oven`, `Open`.
- Full copy: `OVERDUE`, `Behind schedule`, `Preheat the oven`, timer `+2:00`, meta `Overdue by 2 min · Oven`, instruction `Preheat the oven to 200 °C.`, then `UPCOMING` with `18:59 Bake covered About 20 min`, `19:19 Check the fish About 1 min`, `19:20 Finish baking if necessary About 10 min` — the plan's next actions in planned order, unchanged by the delay. The times may sit in the past because 0.1.0 records the delay instead of rewriting the schedule.
- Step `02 Preheat the Oven` is ActiveExpanded with `0 of 1 done · 2 min overdue` and one Overdue action row `Preheat the oven · Overdue · 2 min`. Steps `01`, `03` and `04` are Complete; step `05` is Collapsed with `3 actions · 31 min`.
- The overdue bar uses `#B8422A`; the now line sits at 19:01. Step `05`'s planned bars stay Upcoming because they depend on the preheat: 0.1.0 does not reschedule the plan in the page.
- Behind schedule is not a modal or a banner. The user keeps cooking; the page only changes emphasis.

### Complete

- All actions are checked; every timeline bar is Complete; the now line freezes at the time the final action was checked (the export completes at the serve time, 19:30). It does not jump to the planned serve time when completion happens at another time.
- Mobile compact copy: `COMPLETE`, `19:30`, `Meal complete`, `View meal`.
- Full copy: `SUMMARY`, `Complete`, `Meal complete`, `Served at 19:30 · 3 components · 5 steps`, note `All actions are done. The timeline and steps stay available below.`
- Every step is Complete and collapsed (`Done · X min`). Details remain available.
- `Reset plan` remains available: desktop in the header, tablet in the rail, mobile after the steps.
- The timeline stays visible for reference; it is not replaced by a summary image. On mobile the timeline is horizontally scrolled so the frozen now line and final bars are visible; earlier completed bars remain available by scrolling left, and the desktop Complete frame shows every row's completed bars.

### Infeasible

- The plan cannot fit the requested serve time. This frame requests `Serve 19:00` with the clock at 18:30; the reference plan needs 53 minutes, so the earliest feasible serve is 19:23. The topbar shows the requested `Serve 19:00`, not the reference 19:30.
- The page keeps the topbar and meal header, then replaces the now panel, timeline, and steps with the conflict notice.
- `InfeasibleNotice` 358×211 on mobile, 480×240 on tablet. Surface `color.bg.subtle`, 1px subtle border, radius 8.
- Copy:
  - Eyebrow `CONFLICT`.
  - Title `This meal can't be ready by 19:00` (23/300 uppercase, may wrap).
  - Body `The earliest feasible serve time is 19:23.` (16/400 secondary).
  - Primary `Use 19:23`, 106×48 on mobile / 116×48 on tablet.
  - Quiet `Change serve time`, 160×48 on mobile / 184×48 on tablet.
- Help line below the notice, 13/400 secondary, 28px below on mobile and 30px below on tablet:
  - Mobile: `Adjust the serve time or the recipes to build a plan.`
  - Tablet: `Nothing has been scheduled. Change the serve time to 19:23 or later, or remove a recipe.`
- `Use 19:23` recomputes the plan for the earliest feasible time and stays on the page with the new `serve` query. `Change serve time` returns to the meal page with the serve-time field focused.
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
- The mobile timeline is horizontally scrollable with keyboard and touch; the step labels stay visible.
- The reset confirmation is keyboard accessible; focus returns to the reset button on cancel.

## Implementation mapping

| UI region | Component |
| --- | --- |
| Topbar | `Topbar` Context=Plan + `Wordmark` |
| Page status | `PlanStatus` State=BeforeStart/InProgress/BehindSchedule/Complete |
| Mobile now panel | `NowPanel` Mode=Compact, State=Waiting/Active/CheckDoneness/Complete; Overdue reuses Active with overdue copy |
| Rail now panel | `NowPanel` Mode=Full, State=Waiting/Active/CheckDoneness/Complete; Overdue reuses Active with overdue copy |
| Current action | `NowAction` State=Active/Ready/Overdue/CheckDoneness |
| Upcoming rows | `NextAction` |
| Timeline card | Page composition; tick row and step rows, with `TimelineBar` and `NowLine` instances |
| Timeline rows | Page composition (opaque step label + track); no row component in 0.1.0 |
| Timeline bars | `TimelineBar` State=Upcoming/Active/Complete/Overdue; estimated bars show the `~` mark when the bar is at least 12px wide |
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

Every frame is drawn from the reference meal in [Reference meal](#reference-meal): window `18:30–20:00`, five step rows, eleven actions. Every execution frame shows all five timeline rows above its viewport fold; the infeasible frames replace the timeline with the notice. Page exports are taken at scroll top, so the step list continues below the fold where its content exceeds the frame; in the mobile In progress frame the step list starts at y=652 and the active step 03 begins at y=824. The `ActiveExpanded` step is shown on `plan-tablet-in-progress.png` and `plan-desktop-in-progress.png`, and its lower action rows continue below the 1024px and 900px folds. On mobile the active step is reached through `Open`; `plan-mobile-behind-schedule.png` shows a complete expanded fixed-action step above the fold.
