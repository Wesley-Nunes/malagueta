# Meal Page — `/meals/[slug]`

## Purpose

The meal page is where a cook assembles and confirms a meal before generating its plan. It answers three questions in order: which meal is this, when should it be served, and what recipes make it up.

The page is editorial rather than operational. The plan page owns execution; this page owns selection and intent.

- **Route:** `/meals/[slug]`
- **Penpot page:** `Meal`
- **Primary action:** generate a plan for the selected serve time.
- **Next screen:** `/meals/[slug]/plan?serve=HH:MM`

## Frame matrix

| Breakpoint | Frame | Size | State |
| --- | --- | --- | --- |
| Mobile | `Meal / Mobile / Default` | 390×844 | Valid meal, image present, valid serve time |
| Mobile | `Meal / Mobile / No image` | 390×844 | `Image=Absent` recipe |
| Mobile | `Meal / Mobile / Invalid time` | 390×844 | Serve time `25:00`, field error |
| Mobile | `Meal / Mobile / Recipe error` | 390×844 | First recipe link is broken |
| Tablet | `Meal / Tablet / Default` | 768×1024 | Two recipes in Split layout, scrolled viewport |
| Desktop | `Meal / Desktop / Default` | 1440×900 | Two recipes in Wide layout, 1280px content |

Mobile frames are the top 844px of a scrolling page. Tablet and desktop frames are also viewport crops: the page scrolls, and recipe sections continue below the frame. The sticky action bar is always visible on mobile; it is not part of the scrolling content.

## Layout

### Shared shell

- `Topbar` 64px high, full width, background `color.bg.app`, 1px bottom border `color.border.subtle`.
- Left: `Wordmark` (`malagueta`, Solway 24, lowercase), linked to the meal page.
- Right: real context text. Meal page shows `Serves 4` at 13px, `color.text.primary`.
- Page background: `color.bg.app` (`#FCF5E1`).
- No navigation tabs, no icons, no theme control.

### Mobile — 390px

- Page gutter: 16px.
- Content width: 358px.
- The page scrolls beneath the topbar and the sticky action bar.
- Vertical order and spacing from the top of content:
  - Meal header: 194px tall, 16px top margin.
  - Recipe sections: start 20px after the header, 32px apart.
- The sticky action bar occupies 88px at the bottom of the viewport. The page content needs at least 88px bottom padding so the last ingredient or step is never hidden.

**Meal header (mobile):**

| Element | Type | Position / size |
| --- | --- | --- |
| Eyebrow `MEAL` | `type.eyebrow`, secondary | y 0, 14px high |
| Meal name | `type.h1`, uppercase | y 22, 358×40 |
| Meta `Serves 4 · 3 recipes` | `type.body.sm`, secondary | y 70 |
| `ServeTimeField` | component, State=Default/Filled/Error | y 96, 358×98 |

The mobile header does not contain a generate button. The generate action exists only in the sticky bottom bar, so there is one primary action in view.

### Tablet — 768px

- Page gutter: 24px. Content width: 720px. Content starts at y=88 (24px below the 64px topbar).
- Header is a 158px two-column block:
  - Left `header-text`: 368px wide. Eyebrow, meal name (`type.display.sm`), meta `Serves 4 · 3 recipes · Serve 19:30`.
  - Right `header-actions`: 320px wide at x=400 (32px gap). Contains the `ServeTimeField` (320×98) with 12px gap and the primary `Generate plan` button (320×48).
- Recipes use `RecipeSection` `Layout=Split`, full width 720px, 437px tall, 32px apart.
- No sticky action bar; the page scrolls normally.
- Recipe title uses `type.h2` and may wrap.

### Desktop — 1440px

- Outer page margin: 80px. Content width: 1280px, centered. Content starts at y=96 (32px below the topbar).
- Header is a 106px two-column block:
  - Left `header-text`: 712px wide. Eyebrow, meal name (`type.display.lg`), meta.
  - Right `header-actions`: 520px wide at x=760 (48px gap), flex row aligned center. `ServeTimeField` 320×98 at x=0 and primary `Generate plan` 148×48 at x=332 (12px gap); 40px trailing space.
- Recipes use `RecipeSection` `Layout=Wide`, full width 1280px, 427px tall, 40px apart.
- Image is 420×315; text column is 812px at x=468.
- No sticky action bar.

### Max width and measure

The desktop content is capped at 1280px (`size.page-max`). Prose uses a 620px measure inside the recipe text column; the recipe title and meta may use the full text column.

## Meal header content

| Field | Source | Rules |
| --- | --- | --- |
| Eyebrow | Static | `MEAL`, uppercase, `type.eyebrow` |
| Meal name | Meal data | Uppercase display type; never truncate with an ellipsis on mobile |
| Meta | Derived | `Serves N · N recipes` on mobile; `Serves N · N recipes · Serve HH:MM` on tablet/desktop |
| Serve time | User input / query | 24-hour `HH:MM`; default from the meal or current plan |
| Helper | Static | `We schedule backwards from this time.` |
| Context | Meal data | `Serves N` in the topbar |

Counts are real: use the actual number of recipes and servings. Lorem ipsum never replaces a count, time, unit, or label.

## Serve time field

`ServeTimeField` is a library component with five states: Default, Filled, Focus, Error, Disabled.

- Height 48px, radius 4, 1px `color.border.strong` border, surface `color.bg.surface`.
- Label `Serve time` uses `type.label.sm` (13/500) and sits 8px above the input.
- Value uses `type.time` (16/500). On the empty state the value is the placeholder `HH:MM` in `color.text.secondary`.
- Helper text sits 8px below the input: `We schedule backwards from this time.`
- Error state: border `color.attention.urgent` (`#B8422A`), error text replaces the helper, and the message is real: `Enter a time between 00:00 and 23:59.`
- Focus state: 2px Tangerine 500 ring; the field remains on the cream surface.
- Disabled state: Mocha 100 background, Mocha 400 text, no focus ring.

### Invalid time behavior

`Meal / Mobile / Invalid time` shows `25:00` with the error message. The generate action is disabled in the sticky bar. The bar summary changes to `Fix the serve time` with the same error message, so the reason is visible next to the disabled action.

Do not silently clamp the input. The user must correct it or choose a valid time.

## Recipe collection

A meal is a collection of recipes. The page renders one `RecipeSection` instance per recipe, in meal order, with the meal's real recipe count in the header.

### Stacked — mobile

Order inside a `RecipeSection` (`Layout=Stacked`, `Image=Present`):

1. Image slot 358×260.
2. 16px gap.
3. Recipe index eyebrow: `RECIPE 1`, `RECIPE 2`, … `type.eyebrow`, secondary.
4. 16px gap.
5. Recipe title, `type.h2`, uppercase. May wrap to two lines; the section grows.
6. 16px gap.
7. Description prose, `type.body.md`, secondary. Lorem ipsum is allowed here only.
8. 16px gap.
9. Meta row (24px high): `Serves 4 · 3 components · 3 steps`, `type.body.sm`, secondary, followed by the `MeasurementTag`.
10. 16px gap.
11. `IngredientList` `Columns=One`: fixed 64px amount column, 8px gap, name in 16px primary; row gap 4. See [Ingredient formatting](#ingredient-formatting).
12. 16px gap.
13. `StepOutline` `Density=Default`: numbered read-only steps (`01`–`03`) with title and resource/duration meta. A step that contains an estimated action shows `About 25 min` instead of `25 min`.

A two-line title produces a 767px section; a one-line title produces 733px. The layout is content-driven, not fixed height.

### Meta row and measurement tag

The recipe meta ends with the recipe's measurement system, rendered as a `MeasurementTag` instance (`System=Metric` or `System=Imperial`).

- `MeasurementTag` is a 24px-high pill: `color.bg.inset` background, `color.text.secondary` label, `radius.pill`, 8px horizontal and 4px vertical padding, `type.label.sm` (13/500).
- The tag is part of the recipe, not the meal: it comes from the recipe's `measurementSystem` field and never appears in the meal header, the sticky bar, the plan page, or the timeline.
- The tag sits at the end of the meta row, 8px after the step count, vertically centred with the meta text.
- The tag is informational, not a control: it has no hover, focus, or pressed state.
- The meta row is 24px high in every layout; it never wraps. If the label and tag do not fit on one line, shorten the meta text — do not wrap the tag.

### Ingredient formatting

Ingredient rows are a two-column grid, identical in `Columns=One` and `Columns=Two`:

| Part | Width | Type | Colour |
| --- | --- | --- | --- |
| Amount | fixed 64px | 13/400 | `color.text.secondary` |
| Gap | 8px | — | — |
| Name | fills the row | 16/400 | `color.text.primary` |

Rules:

- The amount column is always 64px, including rows without an amount. The name column therefore starts at the same x in every row.
- The amount is the formatted quantity plus its unit: `800 g`, `30 ml`, `2 cloves`, `3 slices`.
- Unit display forms are pluralised (`1 clove` / `2 cloves`, `1 slice` / `2 slices`, `1 cup` / `1.5 cups`); abbreviations never change (`g`, `kg`, `ml`, `l`, `fl oz`, `tbsp`, `tsp`).
- Count units (`piece`) are not written: the row shows `1` and the ingredient name (`Lemon`), so `1 Lemon` reads correctly.
- `to taste` has no quantity: the amount cell stays empty and the name cell stays at x=72.
- Optional ingredients append an inline `(optional)` after the name, 13/400 in `color.text.secondary`, separated by one space. It is not a badge: no background, border, or separate line. It wraps with the name.
- Amount and name are top-aligned. Long names wrap inside the name column and the row grows; the 64px column never moves and nothing is truncated.
- Ingredient names are authored content. The UI never pluralises or otherwise rewrites a name.

Example row set:

| Amount | Name |
| --- | --- |
| `800 g` | Fish steaks |
| `2 cloves` | Garlic |
| `3 slices` | Bread |
| — | Salt (optional) |

### Readability

The version 2 fields produce labels of very different lengths. These checks are part of review:

- The amount column is a fixed 64px in every row, so the name column starts at the same x whether the amount is `800 g`, `2 cloves`, or empty.
- Rows keep a 24px rhythm with 4px gaps. A wrapping name grows its row; it never moves the amount column, truncates the name, or changes the gap.
- The `(optional)` marker is inline 13/400 secondary text with no background, border, icon, or accent colour. It must not read as a badge or a second label.
- The `MeasurementTag` is the only new element in the meta row. It stays on one line, uses the existing inset pill, and never appears on the plan page.
- No new colour or icon is introduced for optional ingredients. The marker and the tag are quiet, and the ingredient name remains the strongest element in the row.
- A reviewer can verify all of the above on the `IngredientList` variants (optional marker, empty amount, count units) and `Meal / Desktop / Default` (tag and amount column) without measuring by eye: the amount column edge is one vertical line, the row rhythm is regular, and the only colour in the row is primary or secondary text.

### Split — tablet

- Section width 720px, reference height 437px.
- Image slot 280×210 at x=0, y=0.
- Text column 408px at x=312 (32px gap).
- Inside the text column: eyebrow 14, 12px gap, title 34 (one line), 16px gap, description 72, 12px gap, meta row 24, 12px gap, ingredients 109, 12px gap, `StepOutline` 124.

### Wide — desktop

- Section width 1280px, reference height 427px.
- Image slot 420×315 at x=0, y=0.
- Text column 812px at x=468 (48px gap).
- Inside the text column: eyebrow 14, 12px gap, title 40, 12px gap, description 56, 12px gap, meta row 24, 12px gap, ingredients 109, 12px gap, `StepOutline` 124.
- `IngredientList` may use `Columns=Two` when the ingredient count fills the width; the default is `One` unless content proves otherwise.

### Image contract

The image slot is a plain labeled block, not an illustration:

- Background `color.bg.subtle` (`#F6ECD1`), 1px `color.border.subtle` border, radius 8.
- Centered uppercase label `IMAGE — RECIPE PHOTO` in 11/500, `color.text.secondary`.
- Four 12px corner marks in `color.mocha.400` (`#ADA495`), inset 16px. These are the only decorative marks.
- No gradients, no illustration, no fake photo, no overlay controls.

Dimensions are fixed by breakpoint:

| Layout | Slot size |
| --- | --- |
| Stacked (mobile) | 358×260 |
| Split (tablet) | 280×210 |
| Wide (desktop) | 420×315 |

A real photo uses the identical box, `object-fit: cover`, radius 8. Swapping the placeholder for a photo must not change the section height or the text column position.

`Image=Absent` removes the slot entirely and reflows the content to the full width. It does not render an empty box or reserve the image height. The `No image` mobile frame is the reference.

## Sticky action bar — mobile

A 390×88 surface pinned to the bottom of the viewport:

- Background `color.bg.surface`, 1px top border `color.border.subtle`.
- Left summary block at 16px / 26px: title 16/500 primary, meta 13/400 secondary.
- Right primary button 148×48, 16px from the right edge.
- The bar sits above the page content; content scrolls beneath it.
- The bar exists only on mobile. Tablet and desktop place the same action in the header.

### Bar copy matrix

| State | Title | Meta | Button |
| --- | --- | --- | --- |
| Default / valid | `Serve 19:00` | `3 recipes · 4 servings` | `Generate plan`, Primary/Default |
| No image / valid | `Serve 19:30` | `3 recipes · 4 servings` | `Generate plan`, Primary/Default |
| Invalid time | `Fix the serve time` | `Enter a time between 00:00 and 23:59.` | `Generate plan`, Primary/Disabled |
| Recipe error | `Recipe unavailable` | `Remove or fix the recipe to generate a plan.` | `Generate plan`, Primary/Disabled |

The summary reflects the current serve time and real counts. It is not a static label.

## Recipe error state

`Meal / Mobile / Recipe error` covers a broken or removed recipe link:

- The broken section is replaced by an `ErrorState` card (`Kind=MissingRecipe`) 358×134:
  - Recipe title `Oven-baked fish steaks` in 16/500 primary.
  - Message `This recipe link is broken or the recipe was removed.` in 13/400 secondary.
  - Secondary `Remove recipe` button, 154×48, 20px horizontal padding. It removes the broken recipe reference; no plan can be generated until it is removed or fixed.
- The remaining recipes still render normally below. In the reference, `RECIPE 2` follows.
- The header recipe count remains the real meal count (`3 recipes`) until the user removes the broken recipe.
- The generate action is disabled; the bar explains why. A plan cannot be generated from an incomplete meal.

`ErrorState` also has `Kind=InvalidRecipe` for a recipe that fails validation; the same card geometry applies with the validation message.

## Generate action

- Enabled only when the serve time is valid and every recipe resolves and validates.
- On click, navigate to `/meals/[slug]/plan?serve=HH:MM` using the exact entered time.
- While generating, the button shows its Pressed state; do not replace it with a spinner icon.
- If generation fails, keep the user on the meal page and show the failure at the page level; do not navigate to an empty plan.
- The mobile button is disabled in the Invalid time and Recipe error frames. The tablet/desktop header button uses the same enabled/disabled logic.

## Empty and loading states

0.1.0 assumes a meal with at least one recipe. An empty meal is not a designed page state; prevent it upstream (a meal is created with recipes). Do not invent an empty-state illustration or a new card.

While recipes or the meal are loading, keep the page shell and the serve-time field stable, and keep `Generate plan` in its Disabled state with the label unchanged. Do not introduce a spinner or a skeleton that changes the final layout. The `ImagePlaceholder` `Loading` state exists in `_components` for later use but is not rendered on this page in 0.1.0.

## Accessibility and interaction

- Every interactive control is at least 44px tall; buttons and fields use 48px.
- The serve-time input is labeled, not placeholder-only; the error is associated with the field.
- The sticky bar never covers the focused control; add 88px bottom padding to the scroll container.
- The wordmark is a link with an accessible name (`malagueta — home`); it is not an icon.
- The image placeholder label is visible text, but real photos still need alt text from content.
- Do not use color alone for errors: the message and the disabled state both change.
- Motion is limited to a short opacity/position transition on the sticky bar; respect reduced motion.

## Implementation mapping

| UI region | Component |
| --- | --- |
| Topbar | `Topbar` Context=Meal + `Wordmark` |
| Meal header | Page composition; type tokens |
| Serve time | `ServeTimeField` |
| Generate (tablet/desktop) | `Button` Hierarchy=Primary, State=Default/Disabled |
| Recipe | `RecipeSection` Layout=Stacked/Split/Wide, Image=Present/Absent |
| Recipe image | `ImagePlaceholder` State=Empty/Image/Loading/Failed |
| Measurement system | `MeasurementTag` System=Metric/Imperial |
| Ingredients | `IngredientList` Columns=One/Two |
| Step summary | `StepOutline` Density=Compact/Default |
| Broken recipe | `ErrorState` Kind=MissingRecipe/InvalidRecipe |
| Sticky bar (mobile) | Page composition + `Button` |

## Exports

- `meal-mobile-default.png`
- `meal-mobile-no-image.png`
- `meal-mobile-invalid-time.png`
- `meal-mobile-recipe-error.png`
- `meal-tablet-default.png`
- `meal-desktop-default.png`

All files are in [`exports/`](exports/).
