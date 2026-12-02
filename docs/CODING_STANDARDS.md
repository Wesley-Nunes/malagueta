# Coding Standards

## Architectural Principles

### Follow Next.js Conventions

Use the conventions and recommended patterns established by Next.js as the default application architecture.

Avoid introducing additional architectural patterns without a demonstrated need.

## Data Access

Use `@supabase/ssr` for Supabase integration with Next.js.

Keep database access separate from domain logic and UI components.

Use the appropriate Supabase client for the execution context, following the library's server-side and browser-side conventions.

## Validation

Use Zod to validate external inputs and data entering application boundaries.

Validation schemas should provide clear and reusable definitions where appropriate.
