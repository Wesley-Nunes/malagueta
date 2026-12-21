# Technology Stack

## Application

| Layer          | Technology                       | Purpose                           |
| -------------- | -------------------------------- | --------------------------------- |
| Runtime        | Node.js 26 LTS                   | JavaScript runtime                |
| Language       | TypeScript                       | Application development           |
| Framework      | Next.js                          | Full-stack web application        |
| UI             | React Server Components          | Component-based user interface    |
| Styling        | Vanilla CSS, Tailwind CSS        | Application styling               |
| Backend        | Next.js server-side capabilities | Server-side application logic     |
| Database       | Supabase (PostgreSQL)            | Persistent data storage           |
| Authentication | Supabase Auth                    | User authentication               |
| Data access    | `@supabase/ssr`                  | Supabase integration with Next.js |
| Validation     | Zod                              | Input and data validation         |
| PWA            | Next.js, Web App Manifest        | Progressive Web App support       |

## Development Tools

| Tool           | Purpose                                            |
| -------------- | -------------------------------------------------- |
| pnpm           | Package management                                 |
| Supabase CLI   | Local Supabase development and database migrations |
| ESLint         | Code linting                                       |
| Prettier       | Code formatting                                    |
| Vitest         | Unit and integration testing                       |
| Cypress        | End-to-end testing                                 |
| GitHub Actions | CI/CD workflows                                    |
| Vercel         | Application deployment                             |
| Penpot         | UI and design work                                 |

## Development Methodology

Matt Pocock's Spec-Driven Development Skills guide AI-assisted planning and implementation of significant features. The order is `to-spec` → `to-tickets` → `implement-spec`; see [`docs/agents/spec-workflow.md`](agents/spec-workflow.md).

AI agents must use the skills available in the project environment when working on such features.
