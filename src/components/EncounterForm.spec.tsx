// @vitest-environment jsdom
import React, { useState } from "react";
import type { Mock } from "vitest";
import { Provider } from "react-redux";
import { applyMiddleware, createStore } from "redux";
import thunk from "redux-thunk";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import rootReducer from "../redux/reducers";
import EncounterForm from "./EncounterForm";
import { Contact } from "../_models/Contact.model";

// The encounter form on a friend's page (#93): it stays open until the API
// answers, closes once the encounter is saved, and when the API refuses it,
// says so with the API's reason and keeps what was typed.

const ada = { id: 1, first_name: "Ada", last_name: "Lovelace", encounters: [] } as unknown as Contact;
const saved = { id: 7, contact_id: 1, reminder_id: null, verb: "called", details: "Engines", rating: 3, date: "2090-06-14" };

let fetchMock: Mock;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const respond = (status: number, body: unknown) =>
  fetchMock.mockImplementation(() =>
    Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) })
  );

function renderForm() {
  const store = createStore(
    rootReducer,
    { loading: false, contacts: [ada], featuredReminder: {} } as never,
    applyMiddleware(thunk)
  );
  const Harness = () => {
    const [open, setOpen] = useState(true);
    return <EncounterForm open={open} handleOpen={setOpen} contact={ada} />;
  };
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <Harness />
    </Provider>
  );
  const feed = () => store.getState().contacts[0].encounters;
  return { user, feed };
}

const details = () => screen.getByPlaceholderText("Tell us more");

it("closes and adds the encounter to the feed once it's saved", async () => {
  respond(201, saved);
  const { user, feed } = renderForm();

  await user.type(details(), "Engines");
  await user.click(screen.getByRole("button", { name: /submit/i }));

  await waitFor(() => expect(screen.queryByText("Log Your Interaction")).not.toBeInTheDocument());
  expect(feed()).toEqual([saved]);
});

it("stays open with what was typed and shows the API's reason when it refuses", async () => {
  respond(422, { message: ["Verb can't be blank"] });
  const { user, feed } = renderForm();

  await user.type(details(), "Engines");
  await user.click(screen.getByRole("button", { name: /submit/i }));

  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("Your meeting with Ada wasn't saved.");
  expect(alert).toHaveTextContent("Verb can't be blank");
  expect(screen.getByText("Log Your Interaction")).toBeInTheDocument();
  expect(details()).toHaveValue("Engines");
  expect(screen.getByRole("button", { name: /submit/i })).toBeEnabled();
  expect(feed()).toEqual([]);
});

it("shows a fallback when the API refuses without a reason", async () => {
  fetchMock.mockImplementation(() =>
    Promise.resolve({ ok: false, status: 500, json: () => Promise.reject(new SyntaxError("not JSON")) })
  );
  const { user, feed } = renderForm();

  await user.click(screen.getByRole("button", { name: /submit/i }));

  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("Your meeting with Ada wasn't saved.");
  expect(alert).toHaveTextContent("Something went wrong on our end. Please try again.");
  expect(feed()).toEqual([]);
});

it("stays open with what was typed and says it wasn't saved when the API can't be reached", async () => {
  fetchMock.mockImplementation(() => Promise.reject(new TypeError("Failed to fetch")));
  const { user, feed } = renderForm();

  await user.type(details(), "Engines");
  await user.click(screen.getByRole("button", { name: /submit/i }));

  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("Your meeting with Ada wasn't saved.");
  expect(alert).toHaveTextContent("Couldn't reach the server. Check your connection and try again.");
  expect(details()).toHaveValue("Engines");
  expect(feed()).toEqual([]);
});

it("locks the form while the save runs, so nothing typed meanwhile is lost", async () => {
  let answer: (value: unknown) => void = () => {};
  fetchMock.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
  const { user, feed } = renderForm();

  await user.type(details(), "Engines");
  await user.click(screen.getByRole("button", { name: /submit/i }));

  expect(details()).toBeDisabled();
  expect(document.querySelector('input[name="verb"]')).toBeDisabled();
  expect(document.querySelector('input[name="date"]')).toBeDisabled();
  expect(screen.getByRole("button", { name: /cancel/i })).toBeDisabled();
  expect(screen.getByRole("button", { name: /submit/i })).toBeDisabled();
  await user.keyboard("{Escape}");
  expect(screen.getByText("Log Your Interaction")).toBeInTheDocument();

  answer({ ok: true, status: 201, json: () => Promise.resolve(saved) });
  await waitFor(() => expect(screen.queryByText("Log Your Interaction")).not.toBeInTheDocument());
  expect(feed()).toEqual([saved]);
});

it("clears the message once a retry is saved", async () => {
  respond(422, { message: ["Verb can't be blank"] });
  const { user, feed } = renderForm();
  await user.click(screen.getByRole("button", { name: /submit/i }));
  await screen.findByRole("alert");

  respond(201, saved);
  await user.click(screen.getByRole("button", { name: /submit/i }));

  await waitFor(() => expect(screen.queryByText("Log Your Interaction")).not.toBeInTheDocument());
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(feed()).toEqual([saved]);
});
