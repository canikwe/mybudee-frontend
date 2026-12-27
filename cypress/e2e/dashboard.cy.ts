// The dashboard of a user with no friends yet (frontend #102).
//
// Runs against the real backend loaded with spec/e2e/seed.rb. The seeded user
// has friends, so each test signs up a new user through the API.

import { freezeClock, logIn, resetData } from "../support/helpers";

describe("Dashboard with no friends", () => {
  beforeEach(() => {
    resetData();
    freezeClock();

    // The API's address, read from the app's own login request.
    cy.intercept("POST", "**/login").as("login");
    logIn();
    cy.wait("@login").then(({ request }) => {
      const api = request.url.replace(/\/login$/, "");
      const username = `e2e-empty-${Date.now()}`;
      cy.request("POST", `${api}/users`, {
        user: {
          username,
          password: "e2e-password-123",
          first_name: "Sam",
          last_name: "Empty",
          email: `${username}@example.com`,
        },
      }).then(({ body }) => {
        cy.visit("/", { onBeforeLoad: (win) => win.localStorage.setItem("token", body.token) });
      });
    });
  });

  it("opens the new-friend form from Add New Contact", () => {
    cy.contains("h1", "Welcome back, Sam!").should("be.visible");
    cy.contains("You don't have any contacts yet.").should("be.visible");

    cy.contains("a", "Add New Contact").click();

    cy.location("pathname").should("eq", "/contacts/new");
    cy.contains("h3", "Add a new Contact!").should("be.visible");
  });
});
