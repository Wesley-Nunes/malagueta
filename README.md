> **Technology Stack**  
> ![Node.js](https://img.shields.io/badge/Node.js-26-339933?style=for-the-badge&logo=nodedotjs&logoColor=white "Node.js")
> ![TypeScript](https://img.shields.io/badge/TypeScript-fff?style=for-the-badge&logo=typescript&logoColor=3178C6 "TypeScript")
> ![Next.js](https://img.shields.io/badge/Next.js-fff?style=for-the-badge&logo=next.js&logoColor=000 "Next.js")
> ![React](https://img.shields.io/badge/React-fff?style=for-the-badge&logo=react&logoColor=61DAFB "React")
> ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-fff?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4 "Tailwind CSS")
> ![Supabase](https://img.shields.io/badge/Supabase-fff?style=for-the-badge&logo=supabase&logoColor=3FCF8E "Supabase")
> ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-fff?style=for-the-badge&logo=postgresql&logoColor=4169E1 "PostgreSQL")

> **Development/Testing Tools**  
> ![pnpm](https://img.shields.io/badge/pnpm-fff?style=for-the-badge&logo=pnpm&logoColor=F69220 "pnpm")
> ![Supabase CLI](https://img.shields.io/badge/Supabase_CLI-fff?style=for-the-badge&logo=supabase&logoColor=3FCF8E "Supabase CLI")
> ![ESLint](https://img.shields.io/badge/ESLint-fff?style=for-the-badge&logo=eslint&logoColor=4B32C3 "ESLint")
> ![Prettier](https://img.shields.io/badge/Prettier-fff?style=for-the-badge&logo=prettier&logoColor=F7B93E "Prettier")
> ![Vitest](https://img.shields.io/badge/Vitest-fff?style=for-the-badge&logo=vitest&logoColor=6E9F18 "Vitest")
> ![Cypress](https://img.shields.io/badge/Cypress-fff?style=for-the-badge&logo=cypress&logoColor=69D3A7 "Cypress")
> ![Penpot](https://img.shields.io/badge/Penpot-fff?style=for-the-badge&logo=penpot&logoColor=000 "Penpot")

> **CI/CD & Deployment**  
> ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-fff?style=for-the-badge&logo=githubactions&logoColor=2088FF "GitHub Actions")
> ![Vercel](https://img.shields.io/badge/Vercel-fff?style=for-the-badge&logo=vercel&logoColor=000 "Vercel")  
> [![Unit Tests](https://github.com/Wesley-Nunes/malagueta/actions/workflows/unit_tests.yaml/badge.svg)](https://github.com/Wesley-Nunes/malagueta/actions/workflows/unit_tests.yaml)
> [![E2E Tests](https://github.com/Wesley-Nunes/malagueta/actions/workflows/e2e_tests.yaml/badge.svg)](https://github.com/Wesley-Nunes/malagueta/actions/workflows/e2e_tests.yaml)
> [![Code Quality](https://github.com/Wesley-Nunes/malagueta/actions/workflows/code_quality.yaml/badge.svg)](https://github.com/Wesley-Nunes/malagueta/actions/workflows/code_quality.yaml)

---

# malagueta

An open-source meal orchestration platform that transforms individual recipes into optimized, executable cooking plans.

Malagueta helps you combine recipes, adapt ingredient quantities, validate kitchen resources, and coordinate the preparation of complete meals.

## What works in 0.1.0

Version 0.1.0 is a single-recipe vertical slice. Opening the app takes you to the demo meal card, where you can review the dish, its ingredients and its step outline, choose a serve time, and generate a cooking plan.

- Recipes are validated JSON data, not code. The current contract is schema version 2; see the [Recipe Format](docs/RECIPE_FORMAT.md) guide and the demo recipe in `content/recipes/oven-baked-fish-steaks-with-vegetables.json`.
- The planner schedules backwards from the chosen serve time, respecting dependencies and the closed kitchen resources (`cook`, `oven`, `burner`, `bowl`). If the requested time is too soon, the app shows the conflict and the earliest feasible time instead of an impossible plan.
- The plan has a shareable URL carrying the serve time, a step-row timeline, a now panel, expandable steps, and checkable actions that persist in the browser across reloads. Estimated actions show their completion criterion, and once an estimated action passes its planned end unchecked it shows `Check doneness` instead of becoming overdue.
- Accounts, a database, multiple recipes per meal, scaling and measurement conversion are out of scope for 0.1.0. See the [0.1.0 release notes](CHANGELOG.md) for scope and limitations.

## Getting Started

### Prerequisites

- Node.js 26 LTS
- pnpm 12
- Git LFS

### Installation

Install Git LFS so design assets are fetched, then install project dependencies:

```bash
git lfs install
pnpm install
```

If you cloned before installing Git LFS, run `git lfs pull` first.

### Development

Start the application:

```bash
pnpm dev
```

### Build

```bash
pnpm build
```

## Documentation

- [Project Overview](docs/PROJECT.md)
- [Recipe Format](docs/RECIPE_FORMAT.md)
- [Release Notes](CHANGELOG.md)
- [Domain Glossary](docs/GLOSSARY.md)
- [Architecture Decisions](docs/adr/)
- [Technology Stack](docs/TECH_STACK.md)
- [Testing Strategy](docs/TESTING.md)
- [Coding Standards](docs/CODING_STANDARDS.md)
- [Spec-Driven Workflow](docs/agents/spec-workflow.md)

## <a name="license">License</a>

This project is licensed under the MIT License.
