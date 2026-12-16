import type { DeviceType } from "../support/commands";

const MEAL_PATH = "/meals/oven-baked-fish-steaks-with-vegetables";

const STEP_TITLES = [
  "Prepare and Season the Fish",
  "Prepare the Vegetables",
  "Preheat the Oven",
  "Assemble the Dish",
  "Bake the Fish",
];

describe("meal page", () => {
  const devices: DeviceType[] = ["mobile", "tablet", "desktop"];

  devices.forEach((device) => {
    it(`keeps exactly one generate action - ${device}`, () => {
      cy.setDevice(device);
      cy.visit(MEAL_PATH);

      cy.get("button[type='submit']")
        .filter(":visible")
        .should("have.length", 1)
        .and("contain.text", "Generate plan");
    });
  });

  it("redirects / to the demo meal", () => {
    cy.visit("/");

    cy.location("pathname").should("eq", MEAL_PATH);
    cy.get("h1").should(
      "contain.text",
      "Oven-Baked Fish Steaks with Vegetables",
    );
  });

  it("renders the meal card with real counts and ingredients", () => {
    cy.visit(MEAL_PATH);

    cy.get("h1").should(
      "contain.text",
      "Oven-Baked Fish Steaks with Vegetables",
    );
    cy.contains("Serves 4 · 1 recipe").should("be.visible");
    cy.contains("Metric").should("be.visible");
    cy.contains("Serves 4 · 3 components · 5 steps").should("be.visible");

    cy.contains("li", "Fish steaks")
      .find("span")
      .first()
      .should("have.text", "800 g");
    cy.contains("li", "Garlic, thinly sliced")
      .find("span")
      .first()
      .should("have.text", "2 cloves");
    cy.contains("li", "Lemon pepper")
      .find("span")
      .first()
      .should("have.text", "");
    cy.contains("li", "Fresh herbs").should("contain.text", "(optional)");

    cy.get("ol[aria-label='Steps'] li").should(
      "have.length",
      STEP_TITLES.length,
    );

    for (const title of STEP_TITLES) {
      cy.contains("li", title).should("be.visible");
    }

    cy.contains("li", "Prepare and Season the Fish").should(
      "contain.text",
      "Hands-on · About 18 min",
    );

    cy.contains("button", "Generate plan").should("be.visible");
    cy.get("input#serve-time").should("have.value", "19:00");
    cy.contains("We schedule backwards from this time.").should("be.visible");
    cy.contains("Remove recipe").should("not.exist");
  });

  it("shows the recipe error state for an unknown meal", () => {
    cy.visit("/meals/does-not-exist");

    cy.contains("h1", "Recipe unavailable").should("be.visible");
    cy.contains(
      "This recipe link is broken or the recipe was removed.",
    ).should("be.visible");
    cy.contains("content/recipes").should("not.exist");
    cy.contains("Remove recipe").should("not.exist");
  });
});
