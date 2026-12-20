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

const STEP_META = [
  "3 actions · 18 min",
  "1 action · 20 min",
  "2 actions · 8 min",
  "2 actions · 4 min",
  "3 actions · 31 min",
];

const PLAN_DURATION_MIN = 53;

function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes(),
  ).padStart(2, "0")}`;
}

function shiftMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

// The reference recipe takes 53 minutes, so a serve time 75 minutes from now
// always yields a feasible plan with its start still in the future.
function referenceServeDate(): Date {
  const date = new Date(Date.now() + 75 * 60_000);

  date.setSeconds(0, 0);

  return date;
}

function planStartFor(serveDate: Date): Date {
  return shiftMinutes(serveDate, -PLAN_DURATION_MIN);
}

const SECOND_MS = 1_000;

// The plan is built when the page opens, from the browser clock. Visit at or
// before the plan start so the plan is feasible, then jump to the target time.
function visitPlanAt(serve: string, start: Date, target: Date): void {
  if (target.getTime() <= start.getTime()) {
    cy.clock(target.getTime());
    cy.visit(`${PLAN_PATH}?serve=${serve}`);
    return;
  }

  cy.clock(start.getTime());
  cy.visit(`${PLAN_PATH}?serve=${serve}`);
  // Wait for the plan to build at the page's own clock before moving time.
  cy.contains("TIMELINE").should("be.visible");
  cy.clock().invoke("setSystemTime", target.getTime() - SECOND_MS);
  cy.tick(SECOND_MS);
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

  describe("plan detail and now panel", () => {
    it("shows the waiting now panel and collapsed step rows before start - mobile", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("mobile");
      visitPlanAt(serve, start, shiftMinutes(start, -7));

      cy.contains(`Starts ${formatTime(start)}`).should("be.visible");
      cy.get("[data-now-panel='compact']").within(() => {
        cy.contains(`NEXT AT ${formatTime(start)}`).should("be.visible");
        cy.contains("in 7 min").should("be.visible");
        cy.contains("Pat the fish dry").should("be.visible");
        cy.contains("button", "Open").should("be.visible");
      });
      cy.get("[data-now-panel='full']").should("not.be.visible");
      cy.get("[data-now-line]").should("not.exist");
      cy.get("[data-action-row]").should("not.exist");

      cy.get("[data-step-row]").should("have.length", STEP_ORDER.length);
      STEP_ORDER.forEach((name, index) => {
        cy.get("[data-step-row]")
          .eq(index)
          .should("have.attr", "data-state", "collapsed")
          .and("contain.text", name)
          .and("contain.text", STEP_META[index] ?? "");
      });
    });

    it("shows the full waiting panel with the next three actions - desktop", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("desktop");
      visitPlanAt(serve, start, shiftMinutes(start, -7));

      cy.get("[data-now-panel='full']").within(() => {
        cy.contains("NEXT").should("be.visible");
        cy.contains("Pat the fish dry").should("be.visible");
        cy.contains("Hands-on · About 1 min").should("be.visible");
        cy.contains("in 7 min").should("not.exist");

        const rows: { time: Date; name: string; duration: string }[] = [
          { time: shiftMinutes(start, 1), name: "Season the fish", duration: "About 2 min" },
          { time: shiftMinutes(start, 2), name: "Preheat the oven", duration: "20 min" },
          { time: shiftMinutes(start, 3), name: "Marinate the fish", duration: "15 min" },
        ];

        cy.get("ul[aria-label='Upcoming actions'] li").should("have.length", 3);
        rows.forEach((row, index) => {
          cy.get("ul[aria-label='Upcoming actions'] li")
            .eq(index)
            .should("contain.text", formatTime(row.time))
            .and("contain.text", row.name)
            .and("contain.text", row.duration);
        });
      });

      cy.get("main dl")
        .should("contain.text", formatTime(start))
        .and("contain.text", serve)
        .and("contain.text", "53 min")
        .and("contain.text", "3");
    });

    it("shows the active estimated action, countdown, criterion, and action rows - mobile", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("mobile");
      visitPlanAt(serve, start, new Date(start.getTime() + 30_000));

      cy.contains("In progress").should("be.visible");
      cy.get("[data-now-panel='compact']").within(() => {
        cy.contains("NOW").should("be.visible");
        cy.get(".type-time").should("have.text", "0:30");
        cy.contains("Pat the fish dry").should("be.visible");
        cy.contains("button", "Open").should("be.visible");
        cy.contains("The surface of the fish steaks is lightly dry.").should(
          "be.visible",
        );
      });
      cy.get("[data-now-line]").should("exist");
      cy.get("[data-timeline-bar][data-state='active']").should(
        "have.length.at.least",
        1,
      );

      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "activeExpanded")
        .and("contain.text", "01")
        .and("contain.text", "Prepare and Season the Fish")
        .and("contain.text", "0 of 3 done · About 18 min left")
        .and("contain.text", "Hide");

      cy.get("[data-step-row]")
        .eq(0)
        .find("[data-action-row]")
        .should("have.length", 3);
      cy.get("[data-step-row]")
        .eq(0)
        .find("[data-action-row]")
        .eq(0)
        .should("have.attr", "data-state", "active")
        .and("contain.text", "Pat the fish dry")
        .and("contain.text", "Now · About 1 min left")
        .and("contain.text", "The surface of the fish steaks is lightly dry.");
      cy.get("[data-step-row]")
        .eq(0)
        .find("[data-action-row]")
        .eq(1)
        .should("have.attr", "data-state", "upcoming")
        .and("contain.text", "Season the fish")
        .and("contain.text", "Hands-on · About 2 min")
        .and(
          "contain.text",
          "Both sides are seasoned and lightly coated with olive oil.",
        );
      cy.get("[data-step-row]")
        .eq(0)
        .find("[data-action-row]")
        .eq(2)
        .should("have.attr", "data-state", "upcoming")
        .and("contain.text", "Marinate the fish")
        .and("contain.text", "Waiting · 15 min")
        .find("p")
        .should("not.exist");

      cy.get("[data-step-row]")
        .eq(1)
        .should("have.attr", "data-state", "collapsed")
        .and("contain.text", "1 action · 20 min");
    });

    it("shows the full active panel with countdown and criterion - desktop", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("desktop");
      visitPlanAt(serve, start, new Date(start.getTime() + 30_000));

      cy.get("[data-now-panel='full']").within(() => {
        cy.contains("NOW").should("be.visible");
        cy.get(".type-timer").should("have.text", "0:30");
        cy.contains("Pat the fish dry").should("be.visible");
        cy.contains("About 1 min left · Hands-on").should("be.visible");
        cy.contains("The surface of the fish steaks is lightly dry.").should(
          "be.visible",
        );
        cy.get("ul[aria-label='Upcoming actions'] li").should("have.length", 3);
      });
      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "activeExpanded")
        .find("[data-action-row]")
        .eq(0)
        .should("contain.text", "Pat the fish dry")
        .and("contain.text", "Now · About 1 min left");
    });

    it("shows check doneness without a timer when an estimated action passes its end - mobile", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("mobile");
      visitPlanAt(serve, start, shiftMinutes(start, 19));

      cy.contains("In progress").should("be.visible");
      cy.contains("Behind schedule").should("not.exist");
      cy.get("[data-now-panel='compact']")
        .should("have.attr", "data-state", "checkDoneness")
        .within(() => {
          cy.contains("CHECK DONENESS").should("be.visible");
          cy.contains("Pat the fish dry").should("be.visible");
          cy.contains("Open").should("be.visible");
          cy.get(".type-time").should("not.exist");
          cy.contains("The surface of the fish steaks is lightly dry.").should(
            "be.visible",
          );
        });

      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "activeExpanded")
        .and("contain.text", "0 of 3 done · Check doneness")
        .and("not.contain.text", "Overdue")
        .find("[data-action-row]")
        .eq(0)
        .should("have.attr", "data-state", "checkDoneness")
        .and("contain.text", "Pat the fish dry")
        .and("contain.text", "Check doneness")
        .and("contain.text", "The surface of the fish steaks is lightly dry.");
    });

    it("shows the behind-schedule indicator when a fixed action is overdue - desktop", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("desktop");
      visitPlanAt(serve, start, shiftMinutes(start, 24));

      cy.contains("Behind schedule").should("be.visible");
      cy.get("[data-timeline-bar][aria-label^='Preheat the oven']").should(
        "have.attr",
        "data-state",
        "overdue",
      );
      cy.get("[data-step-row]")
        .eq(1)
        .should("contain.text", "Preheat the Oven")
        .and("contain.text", "0 of 1 done · 2 min overdue")
        .find("p.type-body-sm")
        .should("have.class", "text-urgent");
      cy.get("[data-step-row]")
        .eq(1)
        .contains("button", "Details")
        .click();
      cy.get("[data-step-row]")
        .eq(1)
        .find("[data-action-row]")
        .should("have.attr", "data-state", "overdue")
        .and("have.attr", "data-ready", "true")
        .find("[data-ready-pulse]")
        .should("have.attr", "data-ready-pulse", "true");
    });
  });

  describe("execution interactions", () => {
    it("auto-expands the active step and lets the cook collapse it again - mobile", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("mobile");
      cy.clearLocalStorage();
      visitPlanAt(serve, start, new Date(start.getTime() + 30_000));

      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "activeExpanded")
        .contains("button", "Hide")
        .click();
      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "activeCollapsed")
        .contains("button", "Details");
      cy.get("[data-action-row]").should("not.exist");

      cy.tick(1_000);
      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "activeCollapsed");

      cy.get("[data-step-row]")
        .eq(0)
        .contains("button", "Details")
        .click();
      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "activeExpanded");
      cy.get("[data-action-row]")
        .eq(0)
        .should("have.attr", "data-state", "active")
        .and("have.attr", "data-ready", "false");
    });

    it("checks actions per action, derives step progress, and persists across reload - mobile", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("mobile");
      cy.clearLocalStorage();
      visitPlanAt(serve, start, shiftMinutes(start, -7));

      cy.get("[data-step-row]")
        .eq(0)
        .contains("button", "Details")
        .click();
      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "expanded");
      cy.get("[data-step-row]")
        .eq(0)
        .find("[data-action-row]")
        .should("have.length", 3);

      cy.get("[data-action-row]").eq(0).find("label").click();
      cy.get("[data-action-row]")
        .eq(0)
        .should("have.attr", "data-state", "checked")
        .and("contain.text", "Done · About 1 min");
      cy.get("[data-action-row]").eq(0).find("input").should("be.checked");
      cy.get("[data-step-row]").eq(0).should("contain.text", "1 of 3 done");

      cy.get("[data-action-row]").eq(1).find("label").click();
      cy.get("[data-action-row]").eq(1).find("input").should("be.checked");
      cy.get("[data-step-row]").eq(0).should("contain.text", "2 of 3 done");

      cy.reload();

      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "collapsed")
        .and("contain.text", "2 of 3 done");
      cy.get("[data-step-row]")
        .eq(0)
        .contains("button", "Details")
        .click();
      cy.get("[data-action-row]").eq(0).find("input").should("be.checked");
      cy.get("[data-action-row]").eq(1).find("input").should("be.checked");
      cy.get("[data-action-row]").eq(2).find("input").should("not.be.checked");
    });

    it("checks a check-doneness action and only unblocks its dependent once checked - mobile", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("mobile");
      cy.clearLocalStorage();
      visitPlanAt(serve, start, shiftMinutes(start, 19));

      cy.contains("In progress").should("be.visible");
      cy.get("[data-now-panel='compact']").should(
        "have.attr",
        "data-state",
        "checkDoneness",
      );
      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "activeExpanded");

      // Complete the first step early so the active estimated action moves to 03.
      cy.get("[data-step-row]").eq(0).find("[data-action-row]").eq(0).find("label").click();
      cy.get("[data-step-row]")
        .eq(0)
        .find("[data-action-row]")
        .eq(2)
        .find("input")
        .should("be.disabled");
      cy.get("[data-step-row]").eq(0).find("[data-action-row]").eq(1).find("label").click();
      cy.get("[data-step-row]").eq(0).find("[data-action-row]").eq(2).find("label").click();

      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "complete")
        .and("contain.text", "Done · 18 min");
      cy.get("[data-step-row]")
        .eq(2)
        .should("have.attr", "data-state", "activeExpanded")
        .and("contain.text", "0 of 2 done · Check doneness");
      cy.get("[data-now-panel='compact']")
        .should("have.attr", "data-state", "checkDoneness")
        .within(() => {
          cy.contains("CHECK DONENESS").should("be.visible");
          cy.contains("Arrange the vegetables").should("be.visible");
          cy.get(".type-time").should("not.exist");
        });
      cy.contains("Behind schedule").should("not.exist");

      cy.get("[data-step-row]")
        .eq(2)
        .find("[data-action-row]")
        .eq(0)
        .should("have.attr", "data-state", "checkDoneness")
        .find("[data-ready-pulse]")
        .should("have.attr", "data-ready-pulse", "true");
      cy.get("[data-step-row]")
        .eq(2)
        .find("[data-action-row]")
        .eq(1)
        .should("have.attr", "data-state", "upcoming");

      cy.get("[data-step-row]").eq(2).find("[data-action-row]").eq(0).find("label").click();
      cy.get("[data-step-row]")
        .eq(2)
        .find("[data-action-row]")
        .eq(0)
        .should("have.attr", "data-state", "checked")
        .and("contain.text", "Done · About 5 min");
      cy.get("[data-step-row]")
        .eq(2)
        .should("contain.text", "1 of 2 done · Check doneness");
      cy.get("[data-now-panel='compact']").within(() => {
        cy.contains("CHECK DONENESS").should("be.visible");
        cy.contains("Season the vegetables").should("be.visible");
      });
      cy.get("[data-step-row]")
        .eq(2)
        .find("[data-action-row]")
        .eq(1)
        .should("have.attr", "data-state", "checkDoneness");
      cy.get("[data-step-row]")
        .eq(3)
        .should("have.attr", "data-state", "collapsed")
        .and("contain.text", "2 actions · 4 min");

      cy.get("[data-step-row]").eq(2).find("[data-action-row]").eq(1).find("label").click();
      cy.get("[data-step-row]")
        .eq(2)
        .should("have.attr", "data-state", "complete")
        .and("contain.text", "Done · 8 min");
      cy.get("[data-step-row]")
        .eq(3)
        .should("have.attr", "data-state", "activeExpanded");
      cy.get("[data-now-panel='compact']").should(
        "have.attr",
        "data-state",
        "active",
      );
      cy.get("[data-now-panel='compact']").within(() => {
        cy.contains("NOW").should("be.visible");
        cy.contains("Arrange the fish over the vegetables").should("be.visible");
      });
    });

    it("blocks actions out of order and unlocks them in sequence - desktop", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("desktop");
      cy.clearLocalStorage();
      visitPlanAt(serve, start, shiftMinutes(start, -7));

      cy.get("[data-step-row]")
        .eq(0)
        .contains("button", "Details")
        .click();
      const fishInputs = () =>
        cy.get("[data-step-row]").eq(0).find("[data-action-row] input");

      fishInputs().eq(0).should("be.enabled");
      fishInputs().eq(1).should("be.disabled");
      fishInputs().eq(2).should("be.disabled");

      fishInputs().eq(0).click();
      fishInputs().eq(1).should("be.enabled");
      fishInputs().eq(2).should("be.disabled");

      fishInputs().eq(1).click();
      fishInputs().eq(2).should("be.enabled");

      cy.get("[data-step-row]")
        .eq(4)
        .contains("button", "Details")
        .click();
      cy.get("[data-step-row]")
        .eq(4)
        .find("[data-action-row] input")
        .each(($input) => {
          cy.wrap($input).should("be.disabled");
        });
    });

    it("focuses concurrent steps and shows live remaining times - desktop", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("desktop");
      cy.clearLocalStorage();
      visitPlanAt(serve, start, shiftMinutes(start, 12));

      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "activeExpanded");

      // Check the two fish preparation actions so the vegetables step is promoted.
      cy.get("[data-step-row]")
        .eq(0)
        .find("[data-action-row] input")
        .eq(0)
        .click();
      cy.get("[data-step-row]")
        .eq(0)
        .find("[data-action-row] input")
        .eq(1)
        .click();

      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "expanded")
        .find("[data-action-row]")
        .eq(2)
        .should("have.attr", "data-state", "active")
        .and("contain.text", "Marinate the fish")
        .and("contain.text", "Now · 6 min left");
      cy.get("[data-step-row]")
        .eq(1)
        .should("have.attr", "data-state", "activeCollapsed")
        .and("contain.text", "0 of 1 done · 10 min left");
      cy.get("[data-step-row]")
        .eq(2)
        .should("have.attr", "data-state", "activeExpanded");

      cy.get("[data-step-row]")
        .eq(0)
        .contains("button", STEP_ORDER[0] ?? "")
        .click();
      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "activeCollapsed");
      cy.get("[data-step-row]")
        .eq(0)
        .contains("button", STEP_ORDER[0] ?? "")
        .click();
      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "expanded");

      cy.get("[data-step-row]")
        .eq(1)
        .contains("button", STEP_ORDER[1] ?? "")
        .click();
      cy.get("[data-step-row]")
        .eq(1)
        .should("have.attr", "data-state", "expanded")
        .find("[data-action-row]")
        .should("have.attr", "data-state", "active")
        .and("contain.text", "Now · 10 min left");

      cy.get("[data-step-row]")
        .eq(2)
        .should("have.attr", "data-state", "activeExpanded");
      cy.contains("Lorem ipsum").should("not.exist");
    });

    it("freezes the now line at completion time and reset restores live state - desktop", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);
      const completedAt = formatTime(shiftMinutes(start, 20));
      const resetAt = formatTime(shiftMinutes(start, 25));
      const stepActionCounts = [3, 1, 2, 2, 3];

      cy.setDevice("desktop");
      cy.clearLocalStorage();
      visitPlanAt(serve, start, shiftMinutes(start, 20));

      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "activeExpanded");

      for (
        let stepIndex = 0;
        stepIndex < stepActionCounts.length;
        stepIndex++
      ) {
        cy.get("[data-step-row]")
          .eq(stepIndex)
          .then(($row) => {
            const state = $row.attr("data-state") ?? "";

            if (state === "collapsed" || state === "activeCollapsed") {
              cy.wrap($row).find("button").click();
            }
          });

        const count = stepActionCounts[stepIndex] ?? 0;

        for (let actionIndex = 0; actionIndex < count; actionIndex++) {
          cy.get("[data-step-row]")
            .eq(stepIndex)
            .find("[data-action-row] input")
            .eq(actionIndex)
            .click();
        }
      }

      cy.get("[data-now-panel='full']").should(
        "have.attr",
        "data-state",
        "complete",
      );
      cy.get("[data-timeline-bar][data-state='complete']").should(
        "have.length",
        11,
      );
      cy.get("[data-now-line]").should(
        "have.attr",
        "data-now-time",
        completedAt,
      );

      cy.tick(5 * 60_000);
      cy.get("[data-now-line]").should(
        "have.attr",
        "data-now-time",
        completedAt,
      );

      cy.on("window:confirm", () => true);
      cy.contains("button", "Reset plan").filter(":visible").click();

      cy.get("[data-now-panel='full']").should(
        "not.have.attr",
        "data-state",
        "complete",
      );
      cy.get("[data-now-line]").should("have.attr", "data-now-time", resetAt);
      cy.get("[data-timeline-bar][data-state='complete']").should("not.exist");
      cy.get("[data-step-row]").eq(0).then(($row) => {
        const state = $row.attr("data-state") ?? "";

        if (state === "collapsed" || state === "activeCollapsed") {
          cy.wrap($row).find("button").click();
        }
      });
      cy.get("[data-step-row]")
        .eq(0)
        .find("[data-action-row] input")
        .each(($input) => {
          cy.wrap($input).should("not.be.checked");
        });
    });

    (["tablet", "desktop"] as const).forEach((device) => {
      it(`renders expanded steps from recipe data without placeholder copy - ${device}`, () => {
        const serveDate = referenceServeDate();
        const start = planStartFor(serveDate);
        const serve = formatTime(serveDate);

        cy.setDevice(device);
        cy.clearLocalStorage();
        visitPlanAt(serve, start, shiftMinutes(start, -7));

        cy.get("[data-step-row]")
          .eq(0)
          .contains("button", "Details")
          .click();
        cy.get("[data-step-row]")
          .eq(0)
          .should("contain.text", "Pat the fish dry")
          .and("not.contain.text", "Lorem ipsum");
        cy.contains("Lorem ipsum").should("not.exist");
      });
    });

    it("completes the plan when every action is checked and resets it after confirmation - desktop", () => {
      const serveDate = referenceServeDate();
      const start = planStartFor(serveDate);
      const serve = formatTime(serveDate);

      cy.setDevice("desktop");
      cy.clearLocalStorage();
      visitPlanAt(serve, start, shiftMinutes(start, -7));

      const doneMeta = [
        "Done · 18 min",
        "Done · 20 min",
        "Done · 8 min",
        "Done · 4 min",
        "Done · 31 min",
      ];

      for (let stepIndex = 0; stepIndex < STEP_ORDER.length; stepIndex++) {
        cy.get("[data-step-row]")
          .eq(stepIndex)
          .contains("button", "Details")
          .click();
        cy.get("[data-step-row]")
          .eq(stepIndex)
          .find("[data-action-row] label")
          .each(($label) => {
            cy.wrap($label).click();
          });
      }

      cy.contains("Complete").should("be.visible");
      cy.get("[data-now-panel='full']")
        .should("have.attr", "data-state", "complete")
        .within(() => {
          cy.contains("SUMMARY").should("be.visible");
          cy.contains("Meal complete").should("be.visible");
          cy.contains(`Served at ${serve} · 3 components · 5 steps`).should(
            "be.visible",
          );
          cy.contains(
            "All actions are done. The timeline and steps stay available below.",
          ).should("be.visible");
        });
      cy.get("[data-timeline-bar][data-state='complete']").should("have.length", 11);
      cy.get("[data-action-row]").should("not.exist");
      STEP_ORDER.forEach((name, index) => {
        cy.get("[data-step-row]")
          .eq(index)
          .should("have.attr", "data-state", "complete")
          .and("contain.text", name)
          .and("contain.text", doneMeta[index] ?? "");
      });

      let allowReset = false;

      cy.on("window:confirm", (message) => {
        expect(message).to.eq("Reset this plan? This clears action progress.");
        return allowReset;
      });

      cy.contains("button", "Reset plan").filter(":visible").click();
      cy.get("[data-now-panel='full']").should(
        "have.attr",
        "data-state",
        "complete",
      );
      cy.get("[data-timeline-bar][data-state='complete']").should("have.length", 11);

      cy.then(() => {
        allowReset = true;
      });
      cy.contains("button", "Reset plan").filter(":visible").click();

      cy.get("[data-now-panel='full']").should(
        "have.attr",
        "data-state",
        "waiting",
      );
      cy.get("[data-now-panel='full']").within(() => {
        cy.contains("NEXT").should("be.visible");
        cy.contains("Pat the fish dry").should("be.visible");
      });
      cy.get("[data-now-line]").should("not.exist");
      cy.get("[data-timeline-bar][data-state='complete']").should("not.exist");
      cy.get("[data-step-row]")
        .eq(0)
        .should("have.attr", "data-state", "collapsed")
        .and("contain.text", "3 actions · 18 min");

      cy.reload();

      cy.get("[data-now-panel='full']").should(
        "have.attr",
        "data-state",
        "waiting",
      );
      cy.get("[data-step-row]")
        .eq(0)
        .contains("button", "Details")
        .click();
      cy.get("[data-step-row]")
        .eq(0)
        .find("[data-action-row] input")
        .each(($input) => {
          cy.wrap($input).should("not.be.checked");
        });
    });
  });
});
