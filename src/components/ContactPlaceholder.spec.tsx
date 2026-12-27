// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import ContactPlaceholder from "./ContactPlaceholder";

// Frontend #102: the button did nothing in the old app.
it("links Add New Contact to the new-friend page", () => {
  render(<ContactPlaceholder />);
  expect(screen.getByRole("link", { name: "Add New Contact" })).toHaveAttribute("href", "/contacts/new");
});
