// @vitest-environment jsdom
import { screen } from "@testing-library/react";
import ContactForm from "./ContactForm";
import { renderWithStore } from "../test/render";

const DEFAULT_AVATAR = "https://ayogo.com/wp-content/uploads/2015/06/jp-avatar-placeholder.png";

describe("ContactForm's avatar preview", () => {
  async function typeAvatar(address: string) {
    const { user, container } = renderWithStore(<ContactForm />, { loading: false });
    const box = container.querySelector<HTMLInputElement>('input[name="avatar"]')!;
    await user.clear(box);
    await user.type(box, address);
    return box;
  }

  it("shows the typed web address", async () => {
    await typeAvatar("https://example.com/ada.png");
    expect(screen.getByAltText("user_avatar")).toHaveAttribute("src", "https://example.com/ada.png");
  });

  it("shows the default picture for any other address, but keeps what was typed", async () => {
    const box = await typeAvatar("javascript:alert(1)");
    expect(screen.getByAltText("user_avatar")).toHaveAttribute("src", DEFAULT_AVATAR);
    expect(box).toHaveValue("javascript:alert(1)");
  });
});
