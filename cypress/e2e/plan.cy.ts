import type { DeviceType } from "../support/commands";

const PLAN_MEAL_PATH = "/meals/oven-baked-fish-steaks-with-vegetables";
const PLAN_PATH = `${PLAN_MEAL_PATH}/plan`;

const STEP_ORDER = [
  "Prepare and Season the Fish",
  "Preheat the Oven",
  "Prepare the Vegetables",
  "Assemble the Dish",
  "Bake the Fish",
];

function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes(),
  ).padStart(2, "0")}`;
}

function feasibleServeTime(): string {
  // A clock time already passed today means tomorrow, so this stays feasible
  // even when the test runs shortly before midnight.
  return formatTime(new Date(Date.now() + 75 * 60_000));
}

function soonServeTime(): string {
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  // The reference recipe needs over an hour, so any clock time still left
  // today is infeasible. Stay on the same day to keep testing the conflict.
  const target = Math.min(nowMinutes + 10, 23 * 60 + 59);

  if (target <= nowMinutes) {
    return "";
  }

  return `${String(Math.floor(target / 60)).padStart(2, "0")}:${String(
    target % 60,
  ).padStart(2, "0")}`;
}

describe("plan page", () => {
  it("rejects a malformed serve time and does not navigate", () => {
    cy.visit(PLAN_MEAL_PATH);

    cy.get("input#serve-time").first().clear().type("25:00");

    cy.contains("Enter a time between 00:00 and 23:59.").should("be.visible");
    cy.contains("Fix the serve time").should("exist");
    cy.get("button[type='submit']").filter(":visible").should("be.disabled");
    cy.location("pathname").should("eq", PLAN_MEAL_PATH);
  });

  const devices: DeviceType[] = ["mobile", "tablet", "desktop"];

  devices.forEach((device) => {
    it(`generates a feasible plan from the meal picker and renders the step timeline - ${device}`, () => {
      const serve = feasibleServeTime();

      cy.setDevice(device);
      cy.visit(PLAN_MEAL_PATH);

      cy.get("input#serve-time").first().clear().type(serve);
      cy.get("button[type='submit']").filter(":visible").click();

      cy.url().should((url) => {
        expect(new URL(url).pathname).to.eq(PLAN_PATH);
        expect(new URL(url).searchParams.get("serve")).to.eq(serve);
      });

      cy.contains("TIMELINE").should("be.visible");
      cy.contains("Serve " + serve).should("be.visible");

      cy.get("ol[aria-label='Timeline steps'] li").should(
        "have.length",
        STEP_ORDER.length,
      );

      STEP_ORDER.forEach((stepName, index) => {
        cy.get("ol[aria-label='Timeline steps'] li")
          .eq(index)
          .should("contain.text", stepName);
      });

      cy.get("[data-timeline-bar]").should("have.length", 11);

      cy.get("[data-timeline-bar][aria-label^='Preheat the oven']").then(($bar) => {
        const label = $bar.attr("aria-label") ?? "";

        expect(label).to.match(/^Preheat the oven, \d{2}:\d{2}–\d{2}:\d{2}, Oven, /);
        expect(label).not.to.contain("About");
      });

      cy.get("[data-timeline-bar][aria-label^='Bake covered']").then(($bar) => {
        expect($bar.attr("aria-label")).to.contain("About ");
        expect($bar.find("[data-estimate-mark]")).to.have.length(1);
        expect($bar.find("[data-estimate-mark]").text()).to.eq("~");
      });

      cy.get("[data-timeline-bar][aria-label^='Preheat the oven']").should(
        "not.contain.text",
        "~",
      );
    });
  });

  it("shows the earliest feasible time and no timeline for an infeasible request", () => {
    const serve = soonServeTime();

    cy.then(function () {
      if (serve === "") {
        this.skip();
      }
    });

    cy.visit(`${PLAN_PATH}?serve=${serve}`);

    cy.contains("CONFLICT").should("be.visible");
    cy.contains(`This meal can't be ready by ${serve}`).should("be.visible");
    cy.contains(/The earliest feasible serve time is \d{2}:\d{2}\./).should(
      "be.visible",
    );
    cy.contains("TIMELINE").should("not.exist");
    cy.get("[data-timeline-bar]").should("not.exist");
    cy.contains("a", "Change serve time").should(
      "have.attr",
      "href",
      `/meals/oven-baked-fish-steaks-with-vegetables?serve=${serve}#serve-time`,
    );

    cy.contains("button", "Use ").should("not.exist");
    cy.get("a[href*='serve=']")
      .contains(/^Use \d{2}:\d{2}$/)
      .then(($use) => {
        const earliest = $use.text().replace("Use ", "");
        const href = $use.attr("href") ?? "";

        expect(new URL(href, "http://localhost").searchParams.get("serve")).to.eq(
          earliest,
        );

        cy.wrap($use).click();
        cy.location("pathname").should("eq", PLAN_PATH);
        cy.location("search").should((search) => {
          expect(new URLSearchParams(search).get("serve")).to.eq(earliest);
        });
        cy.contains(`Serve ${earliest}`).should("be.visible");
        cy.contains("CONFLICT").should("not.exist");
        cy.contains("TIMELINE").should("be.visible");
      });
  });
});
