# Coding Standards

## Architectural Principles

### Follow Next.js Conventions

Use the conventions and recommended patterns established by Next.js as the default application architecture.

Avoid introducing additional architectural patterns without a demonstrated need.

### Server First, Client Only When Required

Default to server components. Before adding `"use client"`, read the current Next.js and React documentation and verify that the client boundary is actually needed.

- Read URL state through the server `searchParams` prop, not client hooks.
- Keep client components as small islands for state, events, browser APIs, or effects that cannot run on the server.
- Do not mark a whole page or header as a client component to read query parameters.
- Use `Suspense` at the smallest boundary that benefits from streaming or deferred rendering.

### Separation of Concerns

A file owns one thing. Extract helpers, subcomponents and data shaping into their own modules instead of growing a multi-purpose file.

## Project Structure

All Next.js application code lives under `app/`.

| Path                   | Responsibility                                                |
| ---------------------- | ------------------------------------------------------------- |
| `app/**/page.tsx`      | Route content and route-level composition                     |
| `app/**/layout.tsx`    | Shared page chrome and layout-level data                      |
| `app/components/`      | Shared UI components, grouped by feature (`meal/`, …)         |
| `app/lib/`             | App-side modules: data loading, formatting, copy, helpers     |
| `app/styles/`          | Global stylesheet, design tokens and typography               |

- `domain/` holds framework-agnostic business logic and MUST NOT import from `app/`.
- Shared test fixtures live in `test/fixtures/`.
- Route files stay thin: they load or forward data and render components owned by `app/components/`.
- `app/components/` holds React components and their CSS modules only. Non-UI modules such as class-name helpers, copy tables and formatters belong in `app/lib/`.

## Next.js Composition

- Shared chrome such as the topbar belongs in a `layout.tsx`. A `page.tsx` renders only the content of its route.
- When layout chrome depends on the route's query, keep the chrome in the layout and supply the route-specific part through a parallel-route slot (`@topbar`) instead of marking the layout or chrome as a client component.
- Do not add a route group just to give one route a different layout. Put the shared layout on the URL segment and let nested routes reuse it; use a slot for what differs.
- Load route data in server components. When a layout and its page need the same read, share it with `React.cache()` (see `app/lib/recipe-cache.ts`) instead of reading twice or passing data through props.
- Follow the conventions in `node_modules/next/dist/docs/` for this Next.js version before using a route, layout, `params`, slots or data API.

## Styling

Tailwind first: if a declaration can be expressed as a utility, it MUST be a utility on the element. Do not create CSS classes for layout, spacing, sizing, colour or one-off typography.

Vanilla CSS is reserved for:

- design tokens and composite typography that are global by definition;
- normalization;
- brand-specific visuals or animations that utilities cannot express.

Global styles live in `app/styles/`:

| File              | Responsibility                                                            |
| ----------------- | ------------------------------------------------------------------------- |
| `globals.css`     | Tailwind entry; imports tokens and typography; base element styles only    |
| `tokens.css`      | Design tokens (`@theme`) and fixed component sizes                        |
| `typography.css`  | Composite `type.*` tokens as Tailwind `@utility`                          |
| `normalize.css`   | Vendored normalize.css 8.0.1, wrapped in `@layer base`                    |

`tokens.css` and `typography.css` are imported by `globals.css`: Tailwind only transforms `@theme` and `@utility` in its entry stylesheet, so importing them directly from a layout leaves the at-rules untransformed.

Component-specific CSS, only when a utility cannot express it, is a CSS module next to the component. Never hardcode a value that a design token provides.

### Positioning

Do not use `position: absolute` or `position: relative` for general layout. Use normal flow, flexbox, grid, or sticky positioning instead.

Absolute positioning is reserved for purely decorative overlays that do not affect layout, such as image corner marks or a non-interactive indicator. Any such use MUST be justified by its decorative role. Do not position page structure, headers, buttons, form controls, or content with absolute positioning.

### Import Order

Group imports in this order, with one blank line between groups:

1. React imports.
2. Next.js imports.
3. External and platform libraries.
4. Internal components (`@/app/components/...`).
5. Internal hooks (`@/app/hooks/...`).
6. Internal utilities and services (`@/app/lib/...`, local helpers).
7. Types (`import type` from the domain, app, or external packages).
8. Styles (`*.css`).

React and Next.js type-only imports stay with their framework group. All other type-only imports go in the types group.

### UI Verification

Any change that affects the UI MUST be compared against the approved design before it is considered complete. Run the application at each reference breakpoint, compare it with the corresponding export under `design/pages/exports/`, and fix visual drift. Tests and DOM assertions do not replace this comparison. Intentional deviations require owner approval and a note in the page spec.

## File Order

Within a module: types first, then variables and constants, then functions. Exported declarations sit at the end of their group.

## Data Access

Use `@supabase/ssr` for Supabase integration with Next.js.

Keep database access separate from domain logic and UI components.

Use the appropriate Supabase client for the execution context, following the library's server-side and browser-side conventions.

## Validation

Use Zod to validate external inputs and data entering application boundaries.

Validation schemas should provide clear and reusable definitions where appropriate.
