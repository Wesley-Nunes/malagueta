# Application Design Instructions

## Sources of truth

- `DESIGN.md` defines the application's design system.
- `pages/<page-id>.md` defines page requirements.
- Penpot is the source of truth for approved visual layouts, components, variants, and design tokens.
- The Penpot page `_components` is the central library for reusable application components.

## Design principles

### 1. Atomic design

Follow atomic design principles when structuring the application's UI.

Organize components into a clear hierarchy:

- **Primitives:** Basic, reusable UI elements.
- **Components:** Combinations of primitives that provide a specific UI function.
- **Compositions:** Combinations of components that form larger interface sections or complete page structures.

Before creating a component, understand its responsibility, composition, states, and reuse potential.

Avoid creating components that duplicate existing functionality or introduce unnecessary abstractions.

### 2. Token architecture

Design tokens MUST follow a strict three-level hierarchy:

1. **Primitive tokens:** Raw design values, such as colors, spacing, typography, radii, and dimensions.
2. **Semantic tokens:** Contextual meanings assigned to primitive values, such as `text-primary`, `surface-default`, and `border-subtle`.
3. **Component tokens:** Component-specific visual properties, such as `meal-card-background` or `meal-card-padding`.

The hierarchy MUST follow this dependency direction:

`Primitives → Semantic → Components`

Rules:

- Semantic tokens MUST reference primitive tokens.
- Component tokens MUST reference semantic tokens.
- Penpot components MUST use component-level tokens for their visual properties.
- Do not bypass the hierarchy by assigning primitive or arbitrary values directly to established components.
- Reuse existing tokens whenever possible.
- Only introduce new tokens when existing tokens cannot adequately represent the required design.

### 3. Reusability and consistency

- Reuse existing design tokens and components whenever possible.
- Inspect the existing design system before proposing new components or tokens.
- Do not duplicate existing components, variants, or tokens.
- Extend existing components when appropriate instead of creating competing alternatives.
- Keep component responsibilities clear and avoid unnecessary coupling.
- Maintain consistency across all pages.

### 4. Mobile-first approach

This project MUST follow a mobile-first design approach.

- Start every page design with the mobile layout.
- Establish content hierarchy, component behavior, spacing, and interactions for mobile devices first.
- Adapt the approved mobile design to larger breakpoints.
- Use responsive layouts rather than simply scaling up the mobile interface.
- Ensure components remain reusable and consistent across breakpoints.
- Do not compromise mobile usability to accommodate desktop layouts.

## Penpot integration

Penpot is the source of truth for the approved design system.

### 1. Component library organization

Maintain a dedicated Penpot page named `_components`.

This page is the central location for reusable application components.

Rules:

- All reusable application components MUST be organized in `_components`.
- Follow atomic design principles when organizing the component library.
- Group components logically according to their responsibilities.
- Keep component variants and states organized within their respective components.
- Avoid creating duplicate components on individual page-design pages.
- Individual pages MUST consume existing components from the central library.
- Page-specific compositions should remain on their respective page unless they become reusable components.

Design tokens must be maintained through Penpot's token infrastructure, following the three-level hierarchy. The `_components` page is not a replacement for token management.

### 2. Penpot AI Kit

Use Penpot AI Kit capabilities when interacting with Penpot.

Depending on the available capabilities, use it to:

- Inspect existing Penpot pages and design foundations.
- Search for existing components, variants, and tokens.
- Inspect component properties and token relationships.
- Create and organize approved tokens and components.
- Update component structures and variants when approved.
- Design and modify page layouts.
- Verify that created resources follow the established design system.

Always inspect existing resources before creating new ones.

Do not assume a resource does not exist without checking Penpot.

### 3. Before creating anything

- Inspect existing Penpot pages, components, variants, and design tokens.
- Identify reusable components and tokens before proposing new ones.
- Check whether an existing component can be reused, composed, or extended.
- Never create a duplicate component or token without first establishing that an equivalent does not already exist.
- Follow the three-level token hierarchy when proposing new tokens.
- Ensure every Penpot component uses component-level tokens.

### 4. Component and token creation

- Create only the components and tokens required by the current page.
- Follow atomic design principles.
- Preserve existing naming conventions and organizational structures.
- Keep component variants and states explicit.
- Store reusable components in `_components`.
- Do not modify established design foundations without operator approval.

### 5. Approval requirements

The operator MUST approve two separate stages:

1. **Design system approval:** Review and approve the proposed new components and tokens before creating them in Penpot.
2. **Page design approval:** Review and approve the completed page design before considering it finalized.

Do not proceed past an approval gate without explicit operator approval.

## Design workflow

Follow this workflow whenever developing a new page.

### Phase 1 — Understand the requirements

1. Read `DESIGN.md`, `moodboard.md`, and the relevant page specification at `pages/<page-id>.md`.
2. Understand the page's purpose, content, component responsibilities, interactions, and required states.
3. Inspect related pages when necessary to understand existing patterns.
4. Use the `@grill-me` skill when necessary to clarify ambiguous requirements, challenge assumptions, and identify missing information.
5. Identify the mobile-first layout requirements and expected responsive behavior.

**Deliverable:** A clear understanding of what needs to be developed.

### Phase 2 — Identify required design resources

Create an inventory of all Penpot resources required to design the page.

Separate the inventory into:

- Primitive tokens.
- Semantic tokens.
- Component tokens.
- Existing components to reuse.
- Existing components that may need extensions or new variants.
- New components that may be required.
- Component compositions needed for the page.

For each proposed new component or token, explain its purpose and why existing resources are insufficient.

**Deliverable:** A proposed component and token inventory, including the three-level token relationships.

### Phase 3 — Audit Penpot

Inspect Penpot to verify which resources already exist.

- Inspect the `_components` page.
- Search for equivalent components and variants.
- Inspect existing tokens at all three hierarchy levels.
- Identify reusable components and their dependencies.
- Identify opportunities to extend existing components.
- Remove duplicates from the proposed creation list.
- Confirm which resources genuinely need to be created.

Do not create anything during this phase.

**Deliverable:** A final inventory divided into:

- Reuse.
- Extend.
- Create.

### Phase 4 — Present the design system proposal

Present the final component and token inventory to the operator.

Include:

- Components to reuse.
- Components to extend.
- New components to create.
- New tokens to create, organized by hierarchy.
- Relationships between primitive, semantic, and component tokens.
- The intended organization within `_components`.
- A brief justification for every new resource.

**STOP and wait for explicit operator approval.**

Do not create new tokens or components before approval.

### Phase 5 — Create approved resources

After approval, use Penpot AI Kit capabilities to create and organize the approved resources.

- Create approved tokens in their respective hierarchy levels.
- Respect existing naming conventions.
- Create approved reusable components in `_components`.
- Follow atomic design principles.
- Ensure Penpot components use component-level tokens.
- Define required variants and states.
- Reuse existing resources wherever possible.
- Verify that no duplicate resources have been introduced.

**Deliverable:** The approved and implemented design resources in Penpot.

### Phase 6 — Design the page

After the design resources are ready:

- Design the page using the approved components and tokens.
- Follow the page specification.
- Start with the mobile layout.
- Define responsive adaptations for larger breakpoints.
- Preserve component states and interaction requirements.
- Maintain consistency with the established visual identity.
- Do not introduce unapproved design foundations or arbitrary visual decisions.

**Deliverable:** The completed page design in Penpot.

### Phase 7 — Present the page for approval

Present the completed page to the operator.

Include:

- Mobile layout.
- Responsive layouts.
- Component composition.
- Relevant component states.
- Any deviations or unresolved requirements.

**STOP and wait for explicit operator approval.**

Do not consider the page finalized until approval is received.

## Implementation handoff

The approved page specs and exports are the visual contract for implementation. When a feature changes the UI, the implementation MUST be compared against the matching exports at every reference breakpoint before it is considered complete. The rendered site must match the design files; fix drift in layout, spacing, typography, controls, and copy before handoff. Intentional deviations require owner approval and a note in the page spec.

## Scope boundary

This agent is responsible for design preparation and design creation for the current application version.

Implementation is a separate responsibility handled later through the `/implement` skill.

Do not begin application code implementation as part of this design workflow.
