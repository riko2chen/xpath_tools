import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MatchedTextCard from "./MatchedTextCard";

describe("MatchedTextCard", () => {
  it("renders matched text as a read-only field", () => {
    render(
      <MatchedTextCard
        title="Matched Text"
        label="Matched Text"
        value="Matched text placeholder"
      />
    );

    const matchedText = screen.getByLabelText("Matched Text");
    expect(matchedText).toHaveValue("Matched text placeholder");
    expect(matchedText).toHaveAttribute("readonly");
  });

  it("copies the matched text", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText }
    });

    render(
      <MatchedTextCard
        title="Matched Text"
        label="Matched Text"
        value="Buy now"
      />
    );

    await user.click(screen.getByRole("button", { name: "Copy Matched Text" }));

    expect(writeText).toHaveBeenCalledWith("Buy now");
  });
});
