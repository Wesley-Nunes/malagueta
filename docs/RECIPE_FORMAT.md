# Recipe Format

This document defines the contract for a recipe file. It is written for cooks, not only developers: a recipe is data, and the application validates it before using it.

Version 0.1.0 ships the format and one recipe. The authoring interface is a later version, but a cook can already write a recipe by hand.

## Location and naming

Recipes live in `content/recipes/<slug>.json`.

- The file name is the slug.
- The `slug` field must match the file name.
- Slugs use lowercase letters, digits and single hyphens, for example `oven-baked-fish-steaks`.

## Structure

A recipe has four levels:

1. **Recipe** — the dish, its portions and its ingredients.
2. **Component** — a part prepared and served as a unit. Each component becomes a lane in the plan timeline.
3. **Step** — a coarse instruction the cook reads.
4. **Action** — an atomic timed unit that the scheduler places.

Only actions carry time, dependencies and resources. Steps are presentation grouping; they do not affect the schedule.

```json
{
  "schemaVersion": 1,
  "slug": "oven-baked-fish-steaks",
  "name": "Oven-Baked Fish Steaks",
  "description": "A short description of the dish.",
  "servings": 4,
  "ingredients": [{ "name": "Fish steaks", "quantity": "4" }],
  "components": [
    {
      "id": "fish",
      "name": "Fish steaks",
      "steps": [
        {
          "id": "bake",
          "name": "Bake the fish",
          "actions": [
            {
              "id": "bake-fish",
              "name": "Bake the fish",
              "instruction": "Put the tray in the oven and bake until the flesh flakes.",
              "durationMin": 15,
              "dependsOn": ["place-in-oven"],
              "resources": [{ "resource": "oven", "units": 1 }]
            }
          ]
        }
      ]
    }
  ]
}
```

## Fields

### Recipe

| Field           | Type              | Rules                                                        |
| --------------- | ----------------- | ------------------------------------------------------------ |
| `schemaVersion` | number            | Must be `1`.                                                 |
| `slug`          | string            | Lowercase letters, digits and single hyphens; matches file.  |
| `name`          | string            | Non-empty.                                                   |
| `description`   | string            | Non-empty.                                                   |
| `servings`      | integer           | Greater than zero.                                           |
| `ingredients`   | array             | At least one. Quantities are display-only; they are not scaled in 0.1.0. |
| `components`    | array             | At least one.                                                |

An ingredient has a `name` and a `quantity`, both non-empty strings.

### Component

| Field   | Type   | Rules                          |
| ------- | ------ | ------------------------------ |
| `id`    | string | Unique within the recipe.      |
| `name`  | string | Non-empty.                     |
| `steps` | array  | At least one.                  |

### Step

| Field     | Type   | Rules                     |
| --------- | ------ | ------------------------- |
| `id`      | string | Unique within the recipe. |
| `name`    | string | Non-empty.                |
| `actions` | array  | At least one.             |

### Action

| Field         | Type              | Rules                                                                 |
| ------------- | ----------------- | --------------------------------------------------------------------- |
| `id`          | string            | Unique within the recipe; this is the reference used by dependencies. |
| `name`        | string            | Short label for the timeline and the now panel.                       |
| `instruction` | string            | What the cook does.                                                   |
| `durationMin` | integer           | Greater than zero.                                                     |
| `dependsOn`   | array of strings  | Action ids that must finish first. Defaults to `[]`.                   |
| `resources`   | array of demands  | Resources occupied during the action. Defaults to `[]`.                |

A resource demand is `{ "resource": "cook" | "oven" | "burner" | "bowl", "units": integer }`. An action cannot demand the same resource twice.

## Resources and capacity

The recipe declares demand; the kitchen declares capacity. Current capacities:

| Resource | Capacity | Meaning                                      |
| -------- | -------- | -------------------------------------------- |
| `cook`   | 1        | One cook; hands-on actions cannot overlap.   |
| `oven`   | 2        | Two oven trays can be used at the same time. |
| `burner` | 1        | One burner is available.                     |
| `bowl`   | 1        | One mixing bowl is available.                |

A bowl is a vessel resource: use it when an action occupies a container that another action could need, such as marinating. A bowl action does not consume the cook unless the cook is actively working on it.

An action that needs no resource is a waiting action: resting or letting the oven come to temperature. Waiting actions overlap freely.

The resource set is closed in 0.1.0: a recipe cannot invent a resource. Adding one is a schema and capacity change, not a recipe-only change.

Demanding more units than the kitchen capacity is an error and the plan is not generated.

## Dependencies

Dependencies are explicit action ids. There is no implicit sequencing: if action B must follow action A, write `"dependsOn": ["a"]`.

- Every dependency must exist in the same recipe.
- An action cannot depend on itself.
- Cycles are rejected.
- Dependencies may cross components.

## Validation rules

The loader rejects a recipe when:

- `schemaVersion` is not `1`.
- A slug, component id, step id or action id is malformed.
- Component, step or action ids are duplicated.
- A step or component has no actions or steps.
- A duration is not a positive integer.
- An action demands the same resource twice.
- A dependency is missing, self-referential or part of a cycle.
- A demand exceeds the kitchen capacity.

## Worked example

A small pasta dish, used only to show the shape. It is not loaded by the application.

```json
{
  "schemaVersion": 1,
  "slug": "spaghetti-aglio-e-olio",
  "name": "Spaghetti aglio e olio",
  "description": "A quick pasta dish used as the format example.",
  "servings": 2,
  "ingredients": [
    { "name": "Spaghetti", "quantity": "200 g" },
    { "name": "Garlic", "quantity": "4 cloves" },
    { "name": "Olive oil", "quantity": "4 tbsp" },
    { "name": "Chilli flakes", "quantity": "to taste" },
    { "name": "Salt", "quantity": "to taste" }
  ],
  "components": [
    {
      "id": "pasta",
      "name": "Pasta",
      "steps": [
        {
          "id": "boil-water",
          "name": "Boil the water",
          "actions": [
            {
              "id": "fill-pot",
              "name": "Fill the pot",
              "instruction": "Fill a large pot with water and set it on the burner.",
              "durationMin": 1,
              "dependsOn": [],
              "resources": [{ "resource": "cook", "units": 1 }]
            },
            {
              "id": "heat-water",
              "name": "Heat the water",
              "instruction": "Bring the water to a rolling boil.",
              "durationMin": 8,
              "dependsOn": ["fill-pot"],
              "resources": [{ "resource": "burner", "units": 1 }]
            }
          ]
        },
        {
          "id": "garlic-oil",
          "name": "Make the garlic oil",
          "actions": [
            {
              "id": "slice-garlic",
              "name": "Slice the garlic",
              "instruction": "Slice the garlic thinly.",
              "durationMin": 3,
              "dependsOn": [],
              "resources": [{ "resource": "cook", "units": 1 }]
            },
            {
              "id": "warm-oil",
              "name": "Warm the oil",
              "instruction": "Warm the olive oil in a wide pan over low heat.",
              "durationMin": 2,
              "dependsOn": [],
              "resources": [{ "resource": "burner", "units": 1 }]
            },
            {
              "id": "fry-garlic",
              "name": "Fry the garlic",
              "instruction": "Add the garlic and chilli flakes and fry gently until fragrant.",
              "durationMin": 3,
              "dependsOn": ["slice-garlic", "warm-oil"],
              "resources": [{ "resource": "burner", "units": 1 }]
            }
          ]
        },
        {
          "id": "cook-pasta",
          "name": "Cook the pasta",
          "actions": [
            {
              "id": "add-pasta",
              "name": "Add the pasta",
              "instruction": "Salt the water and add the spaghetti.",
              "durationMin": 1,
              "dependsOn": ["heat-water"],
              "resources": [{ "resource": "burner", "units": 1 }]
            },
            {
              "id": "boil-pasta",
              "name": "Boil the pasta",
              "instruction": "Boil until just short of al dente.",
              "durationMin": 9,
              "dependsOn": ["add-pasta"],
              "resources": [{ "resource": "burner", "units": 1 }]
            },
            {
              "id": "drain-pasta",
              "name": "Drain the pasta",
              "instruction": "Reserve a little pasta water and drain the rest.",
              "durationMin": 1,
              "dependsOn": ["boil-pasta"],
              "resources": [{ "resource": "cook", "units": 1 }]
            },
            {
              "id": "toss-and-serve",
              "name": "Toss and serve",
              "instruction": "Toss the pasta in the garlic oil and serve.",
              "durationMin": 1,
              "dependsOn": ["drain-pasta", "fry-garlic"],
              "resources": [{ "resource": "cook", "units": 1 }]
            }
          ]
        }
      ]
    }
  ]
}
```

## Authoring checklist

- Does every action have a duration a cook could actually follow?
- Does every action that needs the cook declare `cook`?
- Are unattended actions free of resources so they can overlap?
- Does every dependency point to an action that must truly finish first?
- Are short actions separated enough that the cook can start them on time?
