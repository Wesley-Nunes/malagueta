# Release Notes

## 0.1.0

### Scope

The first release is a single-recipe vertical slice: one real recipe, a chosen serve time, a plan that starts early enough, and an execution surface the cook can follow while cooking.

- **Recipe as data** — recipes are JSON files validated with Zod before use. Schema version 2 requires a `measurementSystem` and validates ids, dependencies, resource demands, and ingredient quantities and units. The demo dish ships as `content/recipes/oven-baked-fish-steaks-with-vegetables.json`; see [docs/RECIPE_FORMAT.md](docs/RECIPE_FORMAT.md).
- **Meal card** — `/` redirects to the demo meal card. The card renders the image slot, name, description, servings, formatted ingredient list, component and step outline, and serve-time picker.
- **Backward planning** — the planner schedules backwards from the serve time respecting action dependencies and the closed kitchen resources (`cook` 1, `oven` 2, `burner` 1, `bowl` 1). A feasible request produces a deterministic plan; an infeasible request shows the conflict and the earliest feasible time and renders no timeline.
- **Execution surface** — the plan lives at a shareable URL that carries the serve time. It shows a step-row timeline, a now line and now panel, expandable steps with the active step auto-expanded, per-action checkboxes with derived step progress, a pulse when an action reaches its planned end, before-start, in-progress, behind-schedule and complete states, and checked actions that persist in the browser across reloads. There is no sound and no automatic checking.
- **Closed resources** — actions may demand only `cook`, `oven`, `burner` and `bowl`.

### Limitations

- **Estimated durations** — an estimated action's duration is a planning estimate, not a deadline. When it passes its planned end unchecked, the action shows `Check doneness` with its completion criterion instead of becoming overdue or marking the plan behind schedule; it stays active until the cook checks it.
- **Optional ingredients** — optional ingredients are displayed with an `(optional)` marker and are not mandatory requirements. An ingredient whose measurement is `to-taste` shows no amount.
- **No scaling or measurement conversion** — ingredient quantities are display-only. A recipe declares `metric` or `imperial` and uses its own units; quantities are not scaled or converted in this release.
- **Single recipe only** — 0.1.0 loads the one demo recipe. Selecting recipes, combining multiple recipes into a meal, and choosing portions are out of scope.
- **No accounts, database or server persistence** — there is no authentication, no database, and no recipe authoring interface. Checked actions persist only in the browser.
- **Known design limitation** — the step-row timeline assumes at most one concurrent action per step, so concurrent actions inside one step are not supported in 0.1.0.
