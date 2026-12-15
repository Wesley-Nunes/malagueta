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
  const now = new Date();
  const latestSameDayServe = new Date(now);
  latestSameDayServe.setHours(23, 59, 0, 0);

  // The reference recipe needs 53 minutes from serve to start. Keep a minute
  // of headroom between the browser clock and the server render.
  const minFeasible = new Date(now.getTime() + 54 * 60_000);
  const serve = new Date(
    Math.min(
      now.getTime() + 75 * 60_000,
      latestSameDayServe.getTime(),
    ),
  );

  if (serve.getTime() < minFeasible.getTime()) {
    return "";
  }

  return formatTime(serve);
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

  it("generates a feasible plan from the meal picker and renders the step timeline", () => {
    const serve = feasibleServeTime();

    cy.then(function () {
      if (serve === "") {
        this.skip();
      }
    });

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

  it("shows the earliest feasible time and no timeline for an infeasible request", () => {
    cy.visit(`${PLAN_PATH}?serve=00:00`);

    cy.contains("CONFLICT").should("be.visible");
    cy.contains("This meal can't be ready by 00:00").should("be.visible");
    cy.contains(/The earliest feasible serve time is \d{2}:\d{2}\./).should(
      "be.visible",
    );
    cy.contains("TIMELINE").should("not.exist");
    cy.get("[data-timeline-bar]").should("not.exist");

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
