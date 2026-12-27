// @vitest-environment jsdom
import ReminderForm from "./ReminderForm";
import { renderWithStore } from "../test/render";
import { Contact } from "../_models/Contact.model";

const ada = { id: 1, name: "Ada Lovelace", first_name: "Ada", last_name: "Lovelace" } as Contact;

// Frontend #102: the old app ran the name into the dropdown ("Ada Lovelaceon").
it("puts a space between the friend's name and the on / every dropdown", () => {
  const { container } = renderWithStore(
    <ReminderForm title="New reminder" contact={ada} handleClose={() => {}} />,
    { loading: false }
  );
  expect(container.textContent).toContain("Ada Lovelace on");
});
