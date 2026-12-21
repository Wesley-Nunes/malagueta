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

## Breakpoints in Cypress

Use the `cy.setDevice(device)` command from `cypress/support/commands.ts` instead of calling `cy.viewport` directly. It maps the reference frames to viewports:

| Device | Viewport |
| --- | --- |
| `mobile` | 390×844 |
| `tablet` | 768×1024 |
| `desktop` | 1440×900 |

When behavior must hold at every breakpoint, generate one test per device:

```ts
const devices: DeviceType[] = ["mobile", "tablet", "desktop"];

devices.forEach((device) => {
  it(`keeps one generate action - ${device}`, () => {
    cy.setDevice(device);
    cy.visit(MEAL_PATH);
    // assertions
  });
});
```


## Validation

Changes should be validated with the relevant tests.
