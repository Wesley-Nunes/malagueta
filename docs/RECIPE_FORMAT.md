# Recipe Format

This document is the contract for a recipe file. It is written for cooks, not
only developers: a recipe is data, and the application validates it before
using it. If a file breaks a rule below, loading fails with a message that
names the file and the field to fix.

Version 0.1.0 ships the format and one recipe. A cook can already write a
recipe by hand; the authoring interface is a later version.

## Location and naming

Recipes live in `content/recipes/<slug>.json`.

- The file name is the slug: `oven-baked-fish-steaks.json` has the slug
  `oven-baked-fish-steaks`.
- The `slug` field inside the file must match the file name.
- A slug uses lowercase letters, digits and single hyphens, for example
  `oven-baked-fish-steaks`. It cannot contain spaces, underscores, dots or
  slashes.
- The loader refuses a slug that would resolve outside `content/recipes`, and
  refuses a file whose `slug` field does not match its name.

The loader reports missing files, invalid JSON and invalid recipes with the
file path and the field at fault.

## The four levels

A recipe has four levels:

1. **Recipe** — the dish, how many portions it makes, and its ingredients.
2. **Component** — a part of the dish prepared and served as a unit. A component
   carries steps; it does not get its own timeline row.
3. **Step** — a coarse instruction the cook reads. A step groups actions. It is
   never checkable and carries no time, dependencies or resources. A step is the
   unit the plan timeline shows as one row, ordered by its first action start.
4. **Action** — an atomic timed unit of work that the plan places, such as
   "place the fish in the oven". Only actions carry duration, dependencies and
   resources. Only actions are checkable.

A component's steps do not have to run in order. The schedule comes from the
actions and their dependencies, not from the order of the JSON.

## Fields

### Recipe

| Field               | Type   | Rules                                                                    |
| ------------------- | ------ | ------------------------------------------------------------------------ |
| `schemaVersion`     | number | Must be `2`. Version 1 files are rejected.                               |
| `measurementSystem` | string | Required. `"metric"` or `"imperial"`; there is no default.                |
| `slug`              | string | Lowercase letters, digits and single hyphens; matches file.              |
| `name`              | string | Non-empty.                                                               |
| `description`       | string | Non-empty.                                                               |
| `servings`          | integer | Greater than zero.                                                       |
| `ingredients`       | array  | At least one ingredient.                                                 |
| `components`        | array  | At least one component.                                                  |

### Ingredient

| Field         | Type    | Rules                                                                       |
| ------------- | ------- | --------------------------------------------------------------------------- |
| `name`        | string  | Non-empty.                                                                  |
| `quantity`    | number  | Positive and finite. Omitted for `to-taste`; whole for shared count units.   |
| `measurement` | string  | A unit from the recipe's measurement system, or a shared count unit.        |
| `optional`    | boolean | Defaults to `false`.                                                        |

Quantities are display-only; they are not scaled or converted in 0.1.0.

### Units

An ingredient's unit must belong to the recipe's `measurementSystem`, or be a
shared count unit:

| System     | Units                                    |
| ---------- | ---------------------------------------- |
| `metric`   | `mg`, `g`, `kg`, `ml`, `l`               |
| `imperial` | `oz`, `lb`, `tsp`, `tbsp`, `cup`, `fl-oz` |
| shared     | `piece`, `clove`, `slice`, `sprig`, `bunch`, `handful`, `pinch`, `to-taste` |

A metric recipe cannot use `tbsp`; an imperial recipe cannot use `g`. Shared
count units are valid in both systems.

- Mass and volume units may have decimal quantities, such as `1.5` kg or `2.25` ml.
- Shared count units require a positive whole number, such as `2` cloves or
  `1` lemon.
- `to-taste` is the only measurement that omits `quantity`. No other
  measurement may omit it, and `to-taste` may not declare one.

Write the quantity as a number and the unit separately: `{ "name": "Fish
steaks", "quantity": 800, "measurement": "g" }`, not `"800 g"`.

### Component

| Field   | Type   | Rules                          |
| ------- | ------ | ------------------------------ |
| `id`    | string | Unique among component ids.    |
| `name`  | string | Non-empty.                     |
| `steps` | array  | At least one step.             |

### Step

| Field     | Type   | Rules                     |
| --------- | ------ | ------------------------- |
| `id`      | string | Unique among step ids.    |
| `name`    | string | Non-empty.                |
| `actions` | array  | At least one action.      |

### Action

| Field          | Type             | Rules                                                                 |
| -------------- | ---------------- | --------------------------------------------------------------------- |
| `id`           | string           | Unique among action ids; this is the reference used by dependencies.  |
| `name`         | string           | Short label for the timeline and the now panel.                       |
| `instruction`  | string           | What the cook does.                                                   |
| `durationMin`  | integer          | Greater than zero; fractional minutes are rejected.                   |
| `durationKind` | string           | `"fixed"` or `"estimate"`. Defaults to `"fixed"`.                      |
| `doneWhen`     | string           | The completion criterion. Only for `"estimate"`; must be non-empty.   |
| `dependsOn`    | array of strings | Action ids that must finish first. Defaults to `[]`.                  |
| `resources`    | array of demands | Resources occupied while the action runs. Defaults to `[]`.           |

A resource demand is `{ "resource": "cook" | "oven" | "burner" | "bowl",
"units": integer }`. Units are whole numbers and at least `1`.

An action's `durationKind` decides how the cook should read `durationMin`:

- `"fixed"` uses the duration as a hard duration. A fixed action must not have
  `doneWhen`.
- `"estimate"` uses the duration as a planning estimate. It requires a
  non-empty `doneWhen` criterion, because the real endpoint is the food, not the
  clock: `{ "durationMin": 15, "durationKind": "estimate", "doneWhen": "the
  flesh flakes and the centre is just done" }`.

Both kinds still declare a `durationMin`; open-ended durations without a
planning estimate are not part of version 2.

Only the fields listed above are allowed at each level. A misspelled field or a
field placed on the wrong level (such as `durationMin` on a step) is rejected
rather than silently ignored, so the error names the unknown field to fix.

Give an action its own entry only when it has a distinct duration, dependency
or resource boundary. Continuous work stays one action. A very short action is
fine when it marks a resource or dependency change, such as putting a dish in
the oven.

## Ingredients

Ingredients are display-only in 0.1.0. The card lists them so the cook can
gather everything before starting; quantities are not recalculated when the
servings change. A recipe is written for the `servings` it declares.

An ingredient with `"optional": true` may be omitted by the cook; it is
represented and displayed like any other ingredient but is never a mandatory
requirement. An ingredient with `"measurement": "to-taste"` carries no amount.

The recipe's `measurementSystem` is declared once, at the top level. A recipe
never mixes metric and imperial units, so a reader always knows how to interpret
the numbers.

## Dependencies

Dependencies are explicit action ids. There is no implicit sequencing: if
action B must follow action A, write `"dependsOn": ["a"]`.

- Every dependency must exist in the same recipe. Dependencies may cross
  components.
- An action cannot depend on itself.
- Cycles are rejected.
- Dependencies always win over resource packing: the planner never starts an
  action before the actions it depends on have finished.

If two actions have no dependency between them, the planner may overlap them
when the resources allow it.

## Resources and capacity

The recipe declares demand; the kitchen declares capacity. The resource set is
closed in 0.1.0, so a recipe cannot invent equipment the kitchen does not
model:

| Resource | Capacity | Meaning                                            |
| -------- | -------- | -------------------------------------------------- |
| `cook`   | 1        | One cook; hands-on actions cannot overlap.         |
| `oven`   | 2        | Two oven trays can be used at the same time.       |
| `burner` | 1        | One burner is available.                           |
| `bowl`   | 1        | One mixing bowl is available.                      |

- `cook` is the hands-on resource. An action that needs the cook serializes
  with other hands-on actions.
- `oven`, `burner` and `bowl` are equipment. Passive actions on different
  resources overlap; two oven actions can overlap only while the oven demand
  stays within its capacity.
- An action cannot demand the same resource twice. Combine the demands into a
  single entry.
- An action cannot demand more units than the kitchen provides. Demanding
  `{ "resource": "cook", "units": 2 }` or three oven units is an error, and no
  plan is generated.
- A bowl is a vessel: use it when an action occupies a container another
  action could need, such as marinating. A bowl action does not consume the
  cook unless the cook is actively working on it. If it does, declare both
  `bowl` and `cook` demands.

An action that declares no resource is a **waiting action**: resting, letting
the oven come to temperature, or marinating without the cook. Waiting actions
overlap freely with everything except their dependencies.

Adding a new resource is a schema and capacity change, not a recipe-only
change.

## Validation rules

The loader rejects a recipe when:

- the file is missing, is not valid JSON, or its `slug` field does not match
  the file name;
- `schemaVersion` is not `2`;
- `measurementSystem` is missing or is neither `"metric"` nor `"imperial"`;
- a slug, component id, step id or action id is malformed;
- a field is unknown or belongs on another level, so a typo cannot be dropped
  silently;
- component ids, step ids or action ids are duplicated;
- a component has no steps, a step has no actions, or a recipe has no
  components or ingredients;
- an ingredient quantity is not a positive finite number, or a shared count
  unit does not use a whole number;
- `to-taste` declares a quantity, or another measurement omits one;
- an ingredient uses a unit from the other measurement system, or an unknown
  measurement;
- a duration is not a positive whole number of minutes;
- `durationKind` is not `"fixed"` or `"estimate"`;
- a fixed action declares `doneWhen`, or an estimate has no non-empty
  `doneWhen`;
- an action demands the same resource twice;
- a demand exceeds the kitchen capacity for that resource;
- a dependency is unknown, self-referential, or part of a cycle.

Every message names the action, id or field that needs fixing.

## Worked example

A small mushroom dish, used only to show the shape of a complete file. It is
not loaded by the application.

```json
{
  "schemaVersion": 2,
  "measurementSystem": "metric",
  "slug": "garlic-butter-mushrooms-on-toast",
  "name": "Garlic Butter Mushrooms on Toast",
  "description": "A small dish used only to show the recipe format.",
  "servings": 2,
  "ingredients": [
    { "name": "Mushrooms", "quantity": 300, "measurement": "g", "optional": false },
    { "name": "Butter", "quantity": 50, "measurement": "g", "optional": false },
    { "name": "Garlic", "quantity": 2, "measurement": "clove", "optional": false },
    { "name": "Parsley", "quantity": 1, "measurement": "handful", "optional": false },
    { "name": "Sourdough", "quantity": 2, "measurement": "slice", "optional": false },
    { "name": "Salt", "measurement": "to-taste", "optional": true }
  ],
  "components": [
    {
      "id": "mushrooms",
      "name": "Garlic butter mushrooms",
      "steps": [
        {
          "id": "prep",
          "name": "Prepare the mushrooms",
          "actions": [
            {
              "id": "slice-mushrooms",
              "name": "Slice the mushrooms",
              "instruction": "Slice the mushrooms and chop the garlic and parsley.",
              "durationMin": 4,
              "dependsOn": [],
              "resources": [{ "resource": "cook", "units": 1 }]
            }
          ]
        },
        {
          "id": "cook",
          "name": "Cook the mushrooms",
          "actions": [
            {
              "id": "melt-butter",
              "name": "Melt the butter",
              "instruction": "Melt the butter in a frying pan over medium heat, then add the garlic.",
              "durationMin": 1,
              "dependsOn": ["slice-mushrooms"],
              "resources": [
                { "resource": "burner", "units": 1 },
                { "resource": "cook", "units": 1 }
              ]
            },
            {
              "id": "saute-mushrooms",
              "name": "Sauté the mushrooms",
              "instruction": "Add the mushrooms and cook until golden and tender.",
              "durationMin": 7,
              "durationKind": "estimate",
              "doneWhen": "the mushrooms are golden and tender",
              "dependsOn": ["melt-butter"],
              "resources": [{ "resource": "burner", "units": 1 }]
            },
            {
              "id": "rest-mushrooms",
              "name": "Rest the mushrooms",
              "instruction": "Take the pan off the heat and let the mushrooms rest.",
              "durationMin": 1,
              "dependsOn": ["saute-mushrooms"],
              "resources": []
            },
            {
              "id": "toss-herbs",
              "name": "Toss through the herbs",
              "instruction": "Toss the parsley through the rested mushrooms in a mixing bowl.",
              "durationMin": 1,
              "dependsOn": ["rest-mushrooms"],
              "resources": [
                { "resource": "bowl", "units": 1 },
                { "resource": "cook", "units": 1 }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "bread",
      "name": "Toast",
      "steps": [
        {
          "id": "toast-slices",
          "name": "Toast the bread",
          "actions": [
            {
              "id": "toast-bread",
              "name": "Toast the bread",
              "instruction": "Toast the sourdough until crisp.",
              "durationMin": 3,
              "dependsOn": [],
              "resources": [{ "resource": "oven", "units": 1 }]
            }
          ]
        }
      ]
    },
    {
      "id": "serve",
      "name": "Serve",
      "steps": [
        {
          "id": "plate",
          "name": "Plate and serve",
          "actions": [
            {
              "id": "plate-and-serve",
              "name": "Plate and serve",
              "instruction": "Spoon the mushrooms over the toast and serve.",
              "durationMin": 1,
              "dependsOn": ["toss-herbs", "toast-bread"],
              "resources": [{ "resource": "cook", "units": 1 }]
            }
          ]
        }
      ]
    }
  ]
}
```

The example shows the four levels, explicit dependencies across components, a
hands-on `cook` action, a passive `burner` action, a `bowl` action, a waiting
action (`rest-mushrooms`, which declares no resources) and an estimated action
(`saute-mushrooms`, whose endpoint is its `doneWhen` criterion).
