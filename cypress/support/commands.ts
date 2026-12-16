/// <reference types="cypress" />

export type DeviceType = "mobile" | "tablet" | "desktop";

declare global {
  // Cypress custom command types augment the global namespace.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      setDevice(deviceType: DeviceType): Chainable<null>;
    }
  }
}

// Reference frames from design/pages: mobile 390x844, tablet 768x1024,
// desktop 1440x900 (the 90rem desktop breakpoint).
const DEVICES: Record<DeviceType, [number, number]> = {
  mobile: [390, 844],
  tablet: [768, 1024],
  desktop: [1440, 900],
};

Cypress.Commands.add("setDevice", (deviceType: DeviceType) => {
  const dimensions = DEVICES[deviceType];

  if (!dimensions) {
    throw new Error(`Unknown device: ${deviceType}`);
  }

  cy.viewport(...dimensions);

  return cy.wrap(null);
});
