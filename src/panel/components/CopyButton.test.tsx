import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CopyButton from "./CopyButton";

describe("CopyButton", () => {
  it("copies the provided text when clicked", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText }
    });

    render(<CopyButton text="//*[@id='hero']" label="Copy XPath" />);

    await user.click(screen.getByRole("button", { name: "Copy XPath" }));

    expect(writeText).toHaveBeenCalledWith("//*[@id='hero']");
    expect(screen.getByRole("button", { name: "Copy XPath" })).toHaveClass(
      "xpath-panel__copy-button--copied"
    );
  });
});
