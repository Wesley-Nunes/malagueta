# Coding Standards

## Architectural Principles

### Follow Next.js Conventions

Use the conventions and recommended patterns established by Next.js as the default application architecture.

Avoid introducing additional architectural patterns without a demonstrated need.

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

## Next.js Composition

- Shared chrome such as the topbar belongs in a `layout.tsx`. A `page.tsx` renders only the content of its route.
- Load route data in server components. When a layout and its page need the same read, share it with `React.cache()` (see `app/lib/recipe-cache.ts`) instead of reading twice or passing data through props.
- Follow the conventions in `node_modules/next/dist/docs/` for this Next.js version before using a route, layout, `params` or data API.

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

## File Order

Within a module: types first, then variables and constants, then functions. Exported declarations sit at the end of their group.

## Data Access

Use `@supabase/ssr` for Supabase integration with Next.js.

Keep database access separate from domain logic and UI components.

Use the appropriate Supabase client for the execution context, following the library's server-side and browser-side conventions.

## Validation

Use Zod to validate external inputs and data entering application boundaries.

Validation schemas should provide clear and reusable definitions where appropriate.
