## Overview

malagueta is a meal orchestration platform that transforms individual
recipes into optimized, executable cooking plans. The identity connects
the name's association with a spicy pepper to flavor, intensity, and
culinary character, while the product experience communicates
coordination and precision.

The visual system has three complementary ideas:

- **Ingredients:** natural, sensory, fresh, culturally rich, and
  approachable.
- **Actions:** coordinated, deliberate, precise, and rewarding.
- **Identity:** expressive but organized, contemporary, sophisticated,
  and minimal.

The interface should not look like a generic recipe catalogue or a
sterile productivity dashboard. It should bring warmth and culinary
character to a structured tool. The content and interface must remain
easy to scan while users are planning, preparing, and executing a meal.

The moodboard defines the palette and font families/weights. Numeric
type sizes, spacing, radii, component dimensions, and breakpoints in
this document are **proposed implementation defaults**, not measurements
extracted from an existing product interface. Adjust them when real
screens or usability requirements provide better evidence.

**Key characteristics:**

- Warm cream backgrounds rather than stark white.
- Deep Mocha as the primary text color.
- Burnt Tangerine as the primary expressive accent.
- Sea Green as the secondary accent.
- Solway reserved for the brand wordmark.
- Montserrat Light, uppercase, for headings.
- Inter Regular for interface and instructional content.
- Clear hierarchy and calm spacing to support multi-step cooking workflows.

## Colors

The palette is defined by the moodboard. Semantic aliases below map
interface roles to those exact colors; they do not introduce additional
brand hues.

### Background

- **Vanilla Cream** (`{colors.vanilla-cream}` --- `#F6ECD1`): warm
  base tone. Use for broad background areas or large visual fields
  where a little more warmth is useful.
- **Ivory Mist** (`{colors.ivory-mist}` --- `#FCF5E1`): primary
  application background. Use as the default page canvas.
- **Floral White** (`{colors.floral-white}` --- `#FDFAF3`): surface
  tone for cards, inputs, menus, and contained content.

### Text

- **Deep Mocha** (`{colors.deep-mocha}` --- `#362B24`): primary text
  color. Use for headings, body copy, labels, icons, and important
  interface information.

The moodboard defines one text color only. Secondary text, when necessary, **MUST** be requested and approved rather than introducing an unapproved gray or any other hue. Verify contrast before applying opacity
to small text.

### Accents

- **Burnt Tangerine** (`{colors.burnt-tangerine}` --- `#D64B30`):
  primary accent. Use for the primary action, selected/high-priority
  states, and restrained emphasis.
- **Sea Green** (`{colors.sea-green}` --- `#569456`): secondary
  accent. Use for secondary actions and supportive positive emphasis.

## Typography

### Font roles

**Solway** is the brand typeface. Use it for the malagueta wordmark and
brand-specific lockups.

**Montserrat Light (300)** is used for headings. Headings are uppercase
as specified by the moodboard. Keep the light weight and use size,
spacing, and layout to create hierarchy rather than making headings
heavy.

**Inter Regular (400)** is the body typeface. Use it for paragraphs,
recipe content, ingredient quantities, cooking instructions, navigation,
labels, forms, and controls.

## Layout

### Whitespace philosophy

Whitespace should make the cooking process easier to understand. Group
information that belongs to the same task, and separate stages that
require a change of attention. Avoid both extremes: cramped data-dense
lists and oversized decorative gaps that hide useful cooking
information.
