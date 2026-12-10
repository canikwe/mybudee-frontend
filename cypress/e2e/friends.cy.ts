// The friends pages: adding a friend, viewing one, and searching the list
// (frontend #51).
//
// Recorded from the current app and run against both apps. Runs against the
// real backend loaded with spec/e2e/seed.rb, reset before each test, with the
// browser clock frozen at the seed's E2E_TODAY.

import { freezeClock, logIn, resetData } from "../support/helpers";

const friendsList = () => cy.get(".ui.two.cards");

describe("Friends", () => {
  beforeEach(() => {
    resetData();
    freezeClock();
    logIn();
    // The API's first login after a reset can take a few seconds.
    cy.location("pathname", { timeout: 15000 }).should("eq", "/");
  });

  it("adds a friend from the menu and opens their page", () => {
    cy.contains("RT").click();
    cy.contains('[role="option"]', "New Contact").click();
    cy.contains("label", "First Name:").next("input").type("Katherine");
    cy.contains("label", "Last Name:").next("input").type("Johnson");
    cy.contains("Select and option").click();
    cy.contains('[role="option"]', "Friend").click();
    cy.contains("button", "Submit").click();

    cy.contains("h3", "Water Me Please").parent().should("contain.text", "Katherine Johnson");

    cy.contains("a", "Katherine Johnson").click();
    cy.location("pathname").should("match", /^\/friends\/\d+$/);
    // The API dates a new friend by its own clock, not the frozen browser clock.
    cy.contains("h2", "Katherine Johnson").should("contain.text", "Friends since");
    cy.contains("button", "Friend").should("be.visible");
    cy.contains("Current Reminders").should("be.visible");
    cy.contains("Activity Feed").should("be.visible");
  });

  it("adds a friend from /contacts/new", () => {
    // The old app's form throws after saving when it isn't in a modal (it calls
    // a missing handleClose). The friend is still saved; ignore only that error.
    cy.on("uncaught:exception", (err) => !err.message.includes("handleClose is not a function"));
    cy.get('a[href="/friends"]').click();
    cy.location("pathname").should("eq", "/friends");
    cy.visit("/contacts/new");
    cy.contains("h3", "Add a new Contact!").should("be.visible");
    cy.contains("label", "First Name:").next("input").type("Mary");
    cy.contains("label", "Last Name:").next("input").type("Jackson");
    cy.contains("Select and option").click();
    cy.contains('[role="option"]', "Colleague").click();
    cy.intercept("POST", "**/contacts").as("addContact");
    cy.contains("button", "Submit").click();
    cy.wait("@addContact");

    // Reload rather than use the menu: the old app's dev server covers the page
    // with an overlay for the error above. The list then comes from the API.
    cy.visit("/friends");
    friendsList().should("contain.text", "Mary Jackson");
  });

  it("shows a seeded friend's page with their meetings", () => {
    cy.get('a[href="/friends"]').click();
    cy.contains("a", "Ada Lovelace").click();
    cy.location("pathname").should("match", /^\/friends\/\d+$/);
    cy.contains("h2", "Ada Lovelace").should("be.visible");
    cy.contains("Activity Feed").parent().find(".item").should("have.length", 1);
  });

  it("lists every friend, and the search shows only matching friends", () => {
    cy.get('a[href="/friends"]').click();
    cy.contains("h2", "Contact Cards").should("be.visible");
    friendsList().find(".contact-card").should("have.length", 2);

    cy.get('input[placeholder="Search Contacts..."]').type("ADA");
    friendsList().find(".contact-card").should("have.length", 1).and("contain.text", "Ada Lovelace");

    cy.get('input[placeholder="Search Contacts..."]').clear().type("nobody");
    friendsList().find(".contact-card").should("have.length", 0);
  });

  it("sends a friend id that doesn't exist back to the dashboard", () => {
    cy.visit("/friends/999999");
    cy.location("pathname").should("eq", "/");
    cy.contains("h3", "Water Me Please").should("be.visible");
  });
});
