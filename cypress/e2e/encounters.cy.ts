// Logging an encounter (a meeting or call) from a friend's page (frontend #52).
//
// Recorded from the current app and run against both apps. Runs against the
// real backend loaded with spec/e2e/seed.rb, reset before each test, with the
// browser clock frozen at the seed's E2E_TODAY (14 June 2090). Logging an
// encounter from a due reminder is in friends-and-reminders.cy.ts.

import { freezeClock, logIn, resetData } from "../support/helpers";

const activityFeed = () => cy.contains("Activity Feed").parent().find(".item");
const encounterModal = () => cy.contains(".modal", "Log Your Interaction");

describe("Log an encounter from a friend's page", () => {
  beforeEach(() => {
    resetData();
    freezeClock();
    logIn();
    // The API's first login after a reset can take a few seconds.
    cy.location("pathname", { timeout: 15000 }).should("eq", "/");
    cy.get('a[href="/friends"]').click();
    cy.contains("a", "Ada Lovelace").click();
    cy.contains("h2", "Ada Lovelace").should("be.visible");
    activityFeed().should("have.length", 1).and("contain.text", "On June 7th, 90 you Called Ada Lovelace");
  });

  it("RULE-027: saves the encounter and adds it to the friend's activity feed", () => {
    cy.intercept("POST", "**/encounters").as("createEncounter");

    cy.contains("button", "Log New Meeting").click();
    encounterModal().should("be.visible").and("contain.text", "I remembered to").and("contain.text", "Ada!");
    encounterModal().find('input[type="date"]').should("have.value", "2090-06-14");
    encounterModal().find(".ui.rating .icon.active").should("have.length", 3);

    encounterModal().find('input[name="verb"]').type("text");
    encounterModal().find(".ui.rating .icon").eq(4).click();
    encounterModal().find('textarea[placeholder="Tell us more"]').type("Talked about engines");
    encounterModal().contains("button", "Submit").click();

    cy.wait("@createEncounter").then(({ request, response }) => {
      expect(request.body.encounter).to.include({
        verb: "text",
        details: "Talked about engines",
        rating: 5,
        date: "2090-06-14",
      });
      expect(request.body.encounter).not.to.have.property("reminder_id");
      expect(response?.statusCode).to.eq(201);
    });

    cy.get(".modal").should("not.exist");
    activityFeed().should("have.length", 2).and("contain.text", "On June 14th, 90 you texted Ada Lovelace");

    cy.reload();
    activityFeed().should("have.length", 2).and("contain.text", "On June 14th, 90 you texted Ada Lovelace");
  });

  it("creates no encounter when the form is cancelled", () => {
    cy.intercept("POST", "**/encounters", cy.spy().as("createEncounter"));

    cy.contains("button", "Log New Meeting").click();
    encounterModal().find('input[name="verb"]').type("text");
    encounterModal().find('textarea[placeholder="Tell us more"]').type("Never mind");
    encounterModal().contains("button", "Cancel").click();

    cy.get(".modal").should("not.exist");
    activityFeed().should("have.length", 1);
    cy.get("@createEncounter").should("not.have.been.called");

    cy.reload();
    activityFeed().should("have.length", 1);
  });

  it("creates no encounter when the form is closed with Escape", () => {
    cy.intercept("POST", "**/encounters", cy.spy().as("createEncounter"));

    cy.contains("button", "Log New Meeting").click();
    encounterModal().find('input[name="verb"]').type("text");
    cy.get("body").type("{esc}");

    cy.get(".modal").should("not.exist");
    activityFeed().should("have.length", 1);
    cy.get("@createEncounter").should("not.have.been.called");
  });
});
