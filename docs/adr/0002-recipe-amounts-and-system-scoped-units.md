# Recipe amounts and system-scoped units

Status: accepted

An ingredient stores a numeric `quantity` and a `measurement` instead of one free-text amount. The recipe declares a `measurementSystem` — `"metric"` or `"imperial"` — and every non-shared measurement unit must belong to that system. Shared count units (`piece`, `clove`, `slice`, `sprig`, `bunch`, `handful`, `pinch`) are valid in both systems, and `to-taste` is a shared measurement that omits `quantity` because the cook cannot make it precise. Quantities are display-only in 0.1.0: there is no scaling or conversion. Mass and volume allow decimals; shared count units require whole numbers.

An action keeps `durationMin` and adds `durationKind`. A `"fixed"` action treats the duration as a hard duration and must not declare a criterion. An `"estimate"` action treats it as a planning estimate and requires a non-empty `doneWhen`, because its real endpoint is the state of the food rather than the clock. Both kinds still provide a planning duration; open-ended durations are out of scope.

## Considered Options

- **Keep the free-text amount.** Easy to author, but every consumer must re-parse a string, and units cannot be validated or formatted consistently.
- **Store a canonical quantity in one base unit and convert for display.** Supports conversion and scaling, but 0.1.0 does not convert or scale, so the extra normalization would carry unused complexity and risk rounding errors.
- **Let a recipe mix metric and imperial units.** Familiar for some cooks, but it hides which system the recipe is written for and makes a `Metric`/`Imperial` tag impossible to state truthfully.

## Consequences

- The recipe declares its measurement system once; a cross-system unit is a validation error that names the system.
- Shared count units need their own allowed list, and `to-taste` is the only measurement allowed to omit `quantity`.
- Estimated actions carry a completion criterion, so the plan and execution surfaces can show "check doneness" instead of a hard overdue state.
- Ingredient scaling, conversion, reference validation and equipment modeling remain future versions; this decision records the shape they must extend.
