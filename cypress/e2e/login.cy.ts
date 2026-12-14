// Returning user logs in and lands on the dashboard (frontend #47).
//
// Runs against the real backend loaded with spec/e2e/seed.rb from
// canikwe/mybudee-backend, reset before each test.

import { E2E_TODAY, fieldLabelled, freezeClock, logIn, PASSWORD, resetData, USERNAME } from "../support/helpers";

// The old CRA app never turns its loading state on and has no login timeout
// (frontend #83 fixed both only in the Next.js app), so those tests skip there.
// #56 removes the old app and these skips.
const OLD_APP = Cypress.config("baseUrl") === "http://localhost:3000";

// Frontend #89: the toast a request shows when it can't reach the API.
const UNREACHABLE = "Couldn't reach the server. Check your connection and try again.";

// Test names start with the rule IDs from BUSINESS_RULES.md in
// canikwe/mybudee-modernization, like the backend's request specs.
describe("Log in", () => {
  beforeEach(() => {
    resetData();
    freezeClock();
  });

  it("RULE-029: sends a logged-out visitor from the dashboard to the login page", () => {
    cy.visit("/");

    cy.location("pathname").should("eq", "/login");
    cy.contains("h1", "Log In").should("be.visible");
  });

  it("RULE-035, RULE-029: logs a seeded user in, stores their token and lands them on the dashboard", () => {
    logIn("e2e-robin", "e2e-password-123");

    cy.location("pathname").should("eq", "/");
    cy.contains("h1", "Welome back, Robin").should("be.visible");
    cy.window().its("localStorage").invoke("getItem", "token").should("be.a", "string").and("not.be.empty");
  });

  it("RULE-035, RULE-007: shows the user's friends and today's reminder on the dashboard", () => {
    logIn("e2e-robin", "e2e-password-123");

    cy.contains("h3", "Flourishing Friends").parent().should("contain.text", "Ada Lovelace");
    cy.contains("h3", "Water Me Please").parent().should("contain.text", "Grace Hopper");

    cy.contains("h4", "Today's Reminders:").next().should("contain.text", "Call Ada");
  });

  it("RULE-021: shows the generic error and stays on the login page when the password is wrong", () => {
    logIn("e2e-robin", "not-the-password");

    cy.contains("Username and password do not match").should("be.visible");
    cy.contains(UNREACHABLE).should("not.exist");
    cy.location("pathname").should("eq", "/login");
    cy.contains("h1", "Log In").should("be.visible");
    cy.window().its("localStorage").invoke("getItem", "token").should("be.null");
  });

  // Frontend #83: the form stays on the page while the request runs.
  it("RULE-021: keeps the form and the typed username after a wrong password", () => {
    logIn(USERNAME, "not-the-password");

    cy.contains("Username and password do not match").should("be.visible");
    fieldLabelled("Username").should("have.value", USERNAME).and("not.have.attr", "readonly");
    cy.contains("button", "Login").should("not.have.class", "loading").and("be.enabled");
  });

  (OLD_APP ? it.skip : it)("RULE-035: shows a loading button while the login request runs", () => {
    // Hold the API's answer so the loading state can be seen.
    cy.intercept("POST", "**/login", (req) =>
      req.continue((res) => {
        res.setDelay(1500);
      })
    ).as("login");
    logIn();

    cy.contains("button", "Login").should("have.class", "loading").and("be.disabled");
    cy.get("[role=status]").should("have.text", "Logging in");
    fieldLabelled("Username").should("have.value", USERNAME).and("have.attr", "readonly");
    cy.contains("a", "Sign Up").should("have.class", "disabled");

    cy.wait("@login");
    cy.location("pathname").should("eq", "/");
  });

  it("RULE-035: lets the form be sent again when the API can't be reached", () => {
    // Drop login requests, as if the API were down, until the retry below. A
    // flag rather than `times: 1`, since Cypress also matches the CORS preflight.
    let apiDown = true;
    cy.intercept("POST", "**/login", (req) => {
      if (apiDown) req.destroy();
    }).as("login");
    logIn();

    cy.wait("@login");
    // The old app shows nothing here; #89 added the toast only in the Next.js app.
    if (!OLD_APP) cy.contains(UNREACHABLE).should("be.visible");
    cy.location("pathname").should("eq", "/login");
    fieldLabelled("Username").should("have.value", USERNAME).and("not.have.attr", "readonly");
    cy.contains("button", "Login").should("not.have.class", "loading").and("be.enabled");

    cy.then(() => (apiDown = false));
    fieldLabelled("Password").clear().type(PASSWORD, { log: false });
    cy.contains("button", "Login").click();
    cy.location("pathname").should("eq", "/");
  });

  (OLD_APP ? it.skip : it)("RULE-035: lets the form be sent again when the API never answers", () => {
    // Hold login responses past the timeout until the retry below.
    let apiStalled = true;
    cy.intercept("POST", "**/login", (req) => {
      if (apiStalled) {
        req.continue((res) => {
          res.setDelay(60000);
        });
      }
    }).as("login");

    cy.visit("/login");
    fieldLabelled("Username").type(USERNAME);
    fieldLabelled("Password").type(PASSWORD, { log: false });
    // Once the page is up, fake timers too, so the 30-second login timeout can
    // be skipped through. Faking them before the visit stops the page loading.
    cy.clock().then((clock) => clock.restore());
    cy.clock(E2E_TODAY.getTime(), ["Date", "setTimeout", "clearTimeout"]);
    cy.contains("button", "Login").click();

    cy.contains("button", "Login").should("have.class", "loading");
    cy.tick(30000);
    cy.contains(UNREACHABLE).should("be.visible");
    cy.contains("button", "Login").should("not.have.class", "loading").and("be.enabled");
    fieldLabelled("Username").should("have.value", USERNAME).and("not.have.attr", "readonly");

    cy.then(() => (apiStalled = false));
    cy.contains("button", "Login").click();
    cy.location("pathname").should("eq", "/");
  });

  it("RULE-035: shows the full-page spinner while a logged-in user's profile reloads", () => {
    logIn();
    cy.location("pathname").should("eq", "/");

    cy.intercept("GET", "**/profile", (req) =>
      req.continue((res) => {
        res.setDelay(1500);
      })
    ).as("profile");
    cy.reload();
    cy.get(".App > .loading .spinner.icon").should("be.visible");
    cy.wait("@profile");
    cy.contains("h1", "Welome back, Robin").should("be.visible");
  });

  // Frontend #90: a reload whose profile request never answers gives up after
  // 30 seconds, and the user keeps their token.
  (OLD_APP ? it.skip : it)(
    "RULE-035: drops the full-page spinner and keeps the token when the profile reload never answers",
    () => {
      logIn();
      cy.location("pathname").should("eq", "/");

      // Hold profile responses past the timeout until the API comes back below.
      let apiStalled = true;
      cy.intercept("GET", "**/profile", (req) => {
        if (apiStalled) {
          req.continue((res) => {
            res.setDelay(60000);
          });
        }
      }).as("profile");
      // The profile request and its 30-second timer start while the page loads,
      // and faking setTimeout with cy.clock then stops the Next page rendering. So
      // hold back only 30-second timers, and fire them to skip the wait.
      const heldTimers: (() => void)[] = [];
      cy.on("window:before:load", (win) => {
        const realSetTimeout = win.setTimeout;
        win.setTimeout = ((handler: () => void, ms?: number, ...args: unknown[]) => {
          if (ms !== 30000) return realSetTimeout(handler, ms, ...args);
          heldTimers.push(handler);
          return 0;
        }) as typeof win.setTimeout;
      });
      cy.reload();
      cy.get(".App > .loading .spinner.icon").should("be.visible");
      // The reload can load the page more than once, so more than one timer may
      // be held; firing them all is harmless.
      cy.wrap(heldTimers).its("length").should("be.gte", 1);

      cy.then(() => heldTimers.forEach((fire) => fire()));
      cy.get(".App > .loading").should("not.exist");
      cy.contains(UNREACHABLE).should("be.visible");
      cy.location("pathname").should("eq", "/login");
      cy.window().its("localStorage").invoke("getItem", "token").should("be.a", "string").and("not.be.empty");

      // Once the API answers again, a reload logs the user straight back in.
      cy.then(() => (apiStalled = false));
      cy.reload();
      cy.location("pathname").should("eq", "/");
      cy.contains("h1", "Welome back, Robin").should("be.visible");
    },
  );

  // Frontend #89: a refused token isn't a server that can't be reached. The
  // stub is the 401 the API means to send; today it answers a bad token with a
  // 500 (canikwe/mybudee-backend#57).
  (OLD_APP ? it.skip : it)("RULE-029: sends a user with a refused token to the login page without the server toast", () => {
    cy.visit("/login");
    cy.window().then((win) => win.localStorage.setItem("token", "not-a-real-token"));
    cy.intercept("GET", "**/profile", { statusCode: 401, body: { message: "Please log in" } }).as("profile");
    cy.reload();

    cy.wait("@profile");
    cy.location("pathname").should("eq", "/login");
    cy.contains("h1", "Log In").should("be.visible");
    cy.contains(UNREACHABLE).should("not.exist");
  });
});
