// @vitest-environment jsdom
import React, { useState } from "react";
import type { Mock } from "vitest";
import { Provider } from "react-redux";
import { applyMiddleware, createStore } from "redux";
import thunk from "redux-thunk";
import { render, screen, waitFor } from "@testing-library/react";
import { toast } from "react-toastify";
import userEvent from "@testing-library/user-event";
import rootReducer from "../redux/reducers";
import EncounterForm from "./EncounterForm";
import { Contact } from "../_models/Contact.model";

// The encounter form on a friend's page (#93): it stays open until the API
// answers, closes once the encounter is saved, and when the API refuses it,
// says so with the API's reason and keeps what was typed.

const ada = { id: 1, first_name: "Ada", last_name: "Lovelace", encounters: [] } as unknown as Contact;
const saved = {
  id: 7,
  contact_id: 1,
  reminder_id: null,
  verb: "called",
  details: "Engines",
  rating: 3,
  date: "2090-06-14",
};

vi.mock("react-toastify", () => ({ toast: vi.fn() }));

let fetchMock: Mock;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.mocked(toast).mockClear();
});

const respond = (status: number, body: unknown) =>
  fetchMock.mockImplementation(() => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) }));

function renderForm(handleSnooze?: (e: React.MouseEvent) => void) {
  const store = createStore(
    rootReducer,
    { loading: false, contacts: [ada], featuredReminder: {} } as never,
    applyMiddleware(thunk)
  );
  const Harness = () => {
    const [open, setOpen] = useState(true);
    return <EncounterForm open={open} handleOpen={setOpen} contact={ada} handleSnooze={handleSnooze} />;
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

describe("from a due reminder's snooze dialog", () => {
  // That dialog closes on Submit, so a refused save can only be told in a toast.
  const toastText = () => {
    const [content] = vi.mocked(toast).mock.calls[0];
    render(<>{content as React.ReactNode}</>);
    return screen.getByText("Your meeting with Ada wasn't saved.").parentElement;
  };

  it("snoozes, closes, and shows the API's reason in a toast when the save is refused", async () => {
    respond(422, { message: ["Verb can't be blank"] });
    const snooze = vi.fn();
    const { user, feed } = renderForm(snooze);

    await user.click(screen.getByRole("button", { name: /submit/i }));

    expect(snooze).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Log Your Interaction")).not.toBeInTheDocument();
    await waitFor(() => expect(toast).toHaveBeenCalledWith(expect.anything(), { type: "error" }));
    expect(toastText()).toHaveTextContent("Verb can't be blank");
    expect(feed()).toEqual([]);
  });

  it("shows the fallback in the toast when the API gives no reason", async () => {
    respond(500, {});
    const { user } = renderForm(vi.fn());

    await user.click(screen.getByRole("button", { name: /submit/i }));

    await waitFor(() => expect(toast).toHaveBeenCalledWith(expect.anything(), { type: "error" }));
    expect(toastText()).toHaveTextContent("Something went wrong on our end. Please try again.");
  });

  it("shows no toast when the save works", async () => {
    respond(201, saved);
    const { user, feed } = renderForm(vi.fn());

    await user.click(screen.getByRole("button", { name: /submit/i }));

    await waitFor(() => expect(feed()).toEqual([saved]));
    expect(toast).not.toHaveBeenCalled();
  });
});
