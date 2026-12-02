# Testing Strategy

## Testing Tools

Malagueta uses two primary testing tools:

| Tool | Purpose |
|---|---|
| Vitest | Unit and integration testing |
| Cypress | End-to-end testing |

## Test Types

### Unit Tests

Use Vitest to test isolated application logic

### Integration Tests

Use Vitest to verify interactions between application components

### End-to-End Tests

Use Cypress to validate complete user workflows through the application.


## Test Organization

- Keep unit and integration tests close to the modules they cover.
- Organize shared test utilities and fixtures in reusable locations.
- Keep end-to-end tests in a dedicated Cypress test structure.


## Validation

Changes should be validated with the relevant tests.
