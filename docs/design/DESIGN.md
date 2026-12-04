# Malagueta — Design Document

> **Status: skeleton.** Sections marked `TODO` are owned by the project owner. The route, component and state inventories are pre-filled by the implementation side so design and code share one contract.
>
> Source of truth for the 0.1.0 interface. Update this document before changing the UI.

## 1. Art direction and feel

TODO: what the project should feel like, what it must never feel like, and the references that define the direction.

## 2. Routes in 0.1.0

### `/`

A redirect to `/meals/oven-baked-fish-steaks`. No interface.

### `/meals/[slug]`

The meal card. One meal in 0.1.0.

Contents:

- Image slot (see `ImagePlaceholder`).
- Meal name and description.
- Servings, for example "Serves 4".
- Ingredient list. Display-only; no scaling controls in 0.1.0.
- Component and step outline.
- Serve-time picker.
- "Generate plan" action.

States: image present, image absent, invalid serve time.

### `/meals/[slug]/plan?serve=HH:MM`

The plan and its execution. The serve time is in the URL so the plan is shareable and reproducible.

Contents:

- Plan timeline: one lane per component, one bar per action, absolute clock times.
- Now line.
- Now panel: every action in progress, plus the next few.
- Step rows with action-level checkboxes.
- Infeasible notice when the requested serve time is too soon.

States: before start, in progress, behind schedule, complete, infeasible.

TODO: layout, density and visual treatment for each route.

## 3. Typography

TODO: font family, scale, weights and line heights.

## 4. Color palette

TODO: base, surface, text, accent, success, warning and overdue colors. Include contrast ratios.

## 5. Components and states

### `ImagePlaceholder`

Reserves the image box when a recipe has no image. The box has a fixed aspect ratio and identical dimensions with or without an image, so layout never shifts. A real image fills the same box with `object-fit: cover`.

States: empty placeholder, image present, loading, failed.

### `MealCard`

The meal summary and entry point. Uses `ImagePlaceholder`, the ingredient list, the component outline and the serve-time picker.

States: default, image absent, invalid serve time.

### `ServeTimePicker`

Chooses the serve time. Shows the earliest feasible serve time when the current value is too soon.

States: default, invalid format, infeasible.

### `GeneratePlanButton`

Submits the serve time and navigates to the plan.

States: default, disabled, pending.

### `PlanTimeline`

The map of the plan. One lane per component; each action is a bar positioned by start and end time.

States: one component (0.1.0), multiple components (model supports it), before start, in progress, complete.

### `TimelineLane`

One component's row in the timeline.

States: idle, active, complete.

### `StepRow`

A coarse instruction. Header shows the step name and action progress (`2/3`). Expands and collapses on click or touch; auto-expands when it becomes active. The cook may collapse any step, including the active one.

States: collapsed, expanded, active, complete, partially complete.

### `ActionRow`

The checkable unit. Shows name, instruction, duration, resource demands (`cook`, `oven`, `burner`, `bowl`), start and end time.

States: unchecked, checked, ready (visual pulse at the planned end), overdue, active.

### `NowPanel`

The working surface. Lists every action in progress, then the next actions. Shows waiting actions with "until HH:MM" rather than a countdown.

States: no active actions (waiting), one active action, several active actions.

### `NowLine`

A vertical marker on the timeline for the current time. Updates without layout shift.

### `ActionCountdown`

Time remaining for an active action. One per active action, not one per plan.

States: counting, ready, overdue.

### `PlanStatus`

Overall state: before start, in progress, behind schedule, complete.

### `InfeasibleNotice`

Shows that the requested serve time cannot work, the earliest feasible serve time, and a one-click action to use it. No timeline is rendered until a feasible time is chosen.

## 6. Assets and links

- Mood board: [`mood_board.png`](./mood_board.png)
- Mood board rationale: [`mood_board.md`](./mood_board.md)
- Penpot project: TODO (link or file name)
- Exported screens: [`pages/`](./pages/)

## 7. Open design decisions

- Default serve time and its rounding rule.
- Whether the plan header repeats the meal image.
- How the now panel behaves when several actions are active.
- Sound design is explicitly deferred to 0.2.0.
